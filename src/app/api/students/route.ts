import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookies } from "@/lib/auth";
import { hashPassword } from "@/lib/password";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const schoolId = searchParams.get("schoolId");
    const schoolCode = searchParams.get("schoolCode");
    const classId = searchParams.get("classId");
    const className = searchParams.get("className");
    const parentPhone = searchParams.get("parentPhone");
    const nisn = searchParams.get("nisn");
    const studentId = searchParams.get("studentId");
    const homeroomTeacherId = searchParams.get("homeroomTeacherId");
    const search = searchParams.get("search") || searchParams.get("q");

    let query = `
      SELECT 
        st.id, 
        st."id_sekolah" as "schoolId", 
        st."id_kelas" as "classId",
        st."nama" as name, 
        st."nisn" as nisn, 
        st."nama_pengguna" as username, 
        st."nama_kelas" as "className", 
        st."jenis_kelamin" as gender, 
        st."kode_qr" as "qrCode", 
        st."url_avatar" as "avatarUrl", 
        st."tempat_tanggal_lahir" as "birthPlaceDate", 
        st."nama_orang_tua" as "parentName", 
        st."telepon_orang_tua" as "parentPhone", 
        st."email_orang_tua" as "parentEmail", 
        st."alamat" as address, 
        st."persentase_kehadiran" as "attendanceRate", 
        st."rata_rata_nilai" as "averageGrade", 
        st."nilai_harian" as "dailyGrade",
        st."nilai_semester" as "semesterGrade",
        st."bobot_harian" as "dailyWeight",
        st."bobot_semester" as "semesterWeight",
        st."dibuat_pada" as "createdAt", 
        st."diperbarui_pada" as "updatedAt",
        k.id_guru_wali as "homeroomTeacherId",
        k.nama_guru_wali as "homeroomTeacherName",
        json_build_object('id', k.id, 'name', k.nama_kelas, 'gradeLevel', k.tingkat, 'homeroomTeacherName', k.nama_guru_wali) as "classRoom",
        json_build_object('id', s.id, 'code', s.kode, 'name', s.nama) as school
      FROM "siswa" st
      LEFT JOIN "kelas" k ON st."id_kelas" = k.id
      LEFT JOIN "sekolah" s ON st."id_sekolah" = s.id
    `;

    const whereConditions: string[] = [];
    if (studentId) whereConditions.push(`st."id" = '${studentId}'`);
    if (nisn) whereConditions.push(`(st."nisn" = '${nisn}' OR st."nisn" ILIKE '%${nisn}%')`);
    if (classId && classId !== "ALL") whereConditions.push(`st."id_kelas" = '${classId}'`);
    if (className && className !== "ALL") whereConditions.push(`st."nama_kelas" = '${className}'`);
    if (homeroomTeacherId && homeroomTeacherId !== "ALL") whereConditions.push(`k."id_guru_wali" = '${homeroomTeacherId}'`);
    if (parentPhone) whereConditions.push(`(st."telepon_orang_tua" = '${parentPhone}' OR st."telepon_orang_tua" LIKE '%${parentPhone}%')`);
    if (search) {
      const sanitized = search.replace(/'/g, "''");
      whereConditions.push(`(st."nama" ILIKE '%${sanitized}%' OR st."nisn" ILIKE '%${sanitized}%' OR st."nama_pengguna" ILIKE '%${sanitized}%' OR st."nama_orang_tua" ILIKE '%${sanitized}%')`);
    }

    let effectiveSchoolId = schoolId;
    const adminUser = await getAdminFromCookies();
    if (adminUser && adminUser.role !== "SUPER_ADMIN" && adminUser.role !== "ADMIN_PUSAT" && adminUser.schoolId) {
      effectiveSchoolId = adminUser.schoolId;
    }

    if (effectiveSchoolId && effectiveSchoolId !== "ALL") {
      whereConditions.push(`st."id_sekolah" = '${effectiveSchoolId}'`);
    } else if (schoolCode && schoolCode !== "ALL") {
      whereConditions.push(`s."kode" = '${schoolCode}'`);
    }

    if (whereConditions.length > 0) {
      query += ` WHERE ` + whereConditions.join(" AND ");
    }
    query += ` ORDER BY st."nama" ASC`;

    const students: any[] = await prisma.$queryRawUnsafe(query);
    return NextResponse.json({ success: true, data: students });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await getAdminFromCookies();
    if (!admin) {
      return NextResponse.json({ success: false, error: "Akses ditolak" }, { status: 401 });
    }

    const {
      schoolId,
      classId,
      name,
      nisn,
      className,
      gender,
      avatarUrl,
      birthPlaceDate,
      parentName,
      parentPhone,
      parentEmail,
      address,
      username: rawUsername,
      password: rawPasswordInput,
      createParentAccount = true,
      attendanceRate,
      averageGrade,
      dailyGrade,
      semesterGrade,
      dailyWeight,
      semesterWeight,
    } = await req.json();

    const cleanName = String(name || "").trim();
    if (!cleanName) {
      return NextResponse.json({ success: false, error: "Nama lengkap siswa wajib diisi." }, { status: 400 });
    }

    const isBranchScoped = admin.role !== "SUPER_ADMIN" && admin.role !== "ADMIN_PUSAT" && Boolean(admin.schoolId);
    let targetSchoolId = isBranchScoped ? admin.schoolId : (schoolId || admin.schoolId);
    if (!targetSchoolId) {
      const defaultSchool: any[] = await prisma.$queryRawUnsafe(`SELECT id FROM "sekolah" ORDER BY "urutan" ASC LIMIT 1`);
      targetSchoolId = defaultSchool[0]?.id;
    }

    const studentNisn = String(nisn || "").trim() || `NISN-${Date.now()}`;

    // Validate duplicate NIM/NISN within the same school branch
    const duplicate = await prisma.student.findUnique({
      where: {
        schoolId_nisn: {
          schoolId: targetSchoolId,
          nisn: studentNisn,
        },
      },
      select: { id: true, name: true },
    });
    if (duplicate) {
      return NextResponse.json(
        { success: false, error: `NIM/NISN "${studentNisn}" sudah terdaftar atas nama ${duplicate.name} di cabang sekolah ini.` },
        { status: 400 }
      );
    }

    let finalClassName = String(className || "").trim() || "Belum Ada Kelas";
    let targetClassId = classId || null;

    if (targetClassId) {
      const foundClass = await prisma.classRoom.findUnique({
        where: { id: targetClassId },
        select: { id: true, name: true },
      });
      if (foundClass) {
        finalClassName = foundClass.name;
      } else {
        targetClassId = null;
      }
    }

    let finalUsername: string | null = null;
    let passwordHash: string | null = null;
    let plainPasswordUsed: string | null = null;

    if (createParentAccount) {
      const cleanCustomUsername = String(rawUsername || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, "");

      const autoBase = cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 14) || `siswa${studentNisn.replace(/[^a-z0-9]/gi, "").toLowerCase()}`;

      let candidate = cleanCustomUsername || autoBase;
      let suffix = 0;
      while (true) {
        const [takenAdmin, takenStudent] = await Promise.all([
          prisma.adminUser.findUnique({ where: { username: candidate }, select: { id: true } }),
          prisma.student.findUnique({ where: { username: candidate }, select: { id: true } }),
        ]);
        if (!takenAdmin && !takenStudent) break;
        suffix += 1;
        candidate = suffix === 1
          ? `${cleanCustomUsername || autoBase}${studentNisn.replace(/[^a-z0-9]/gi, "").toLowerCase()}`
          : `${cleanCustomUsername || autoBase}${suffix}`;
      }

      finalUsername = candidate;
      const customPass = String(rawPasswordInput || "").trim();
      if (customPass && customPass.length < 6) {
        return NextResponse.json(
          { success: false, error: "Kata sandi akun orang tua minimal 6 karakter (atau kosongkan untuk default 123456)." },
          { status: 400 }
        );
      }
      plainPasswordUsed = customPass || "123456";
      passwordHash = await hashPassword(plainPasswordUsed);
    }

    const created = await prisma.student.create({
      data: {
        schoolId: targetSchoolId,
        classId: targetClassId,
        name: cleanName,
        nisn: studentNisn,
        username: finalUsername,
        passwordHash,
        className: finalClassName,
        gender: gender === "P" ? "P" : "L",
        qrCode: `STUDENT:${studentNisn}`,
        avatarUrl: avatarUrl || "https://i.pravatar.cc/150",
        birthPlaceDate: String(birthPlaceDate || "").trim() || "-",
        parentName: String(parentName || "").trim() || "-",
        parentPhone: String(parentPhone || "").trim() || "-",
        parentEmail: String(parentEmail || "").trim() || null,
        address: String(address || "").trim() || "-",
        attendanceRate: attendanceRate !== undefined && attendanceRate !== null && !isNaN(Number(attendanceRate)) ? Number(attendanceRate) : 0.0,
        averageGrade: averageGrade !== undefined && averageGrade !== null && !isNaN(Number(averageGrade)) ? Number(averageGrade) : 0.0,
        dailyGrade: dailyGrade !== undefined && dailyGrade !== null && !isNaN(Number(dailyGrade)) ? Number(dailyGrade) : 0.0,
        semesterGrade: semesterGrade !== undefined && semesterGrade !== null && !isNaN(Number(semesterGrade)) ? Number(semesterGrade) : 0.0,
        dailyWeight: dailyWeight !== undefined && dailyWeight !== null ? Number(dailyWeight) : 40.0,
        semesterWeight: semesterWeight !== undefined && semesterWeight !== null ? Number(semesterWeight) : 40.0,
      },
    });

    if (createParentAccount && finalUsername && passwordHash) {
      await prisma.adminUser.upsert({
        where: { username: finalUsername },
        update: {
          schoolId: targetSchoolId,
          passwordHash,
          name: `Wali ${cleanName}`,
          phone: String(parentPhone || "").trim() || null,
          email: String(parentEmail || "").trim() || null,
          role: "ORTU",
          classId: targetClassId,
          assignedClass: finalClassName,
        },
        create: {
          schoolId: targetSchoolId,
          username: finalUsername,
          passwordHash,
          name: `Wali ${cleanName}`,
          phone: String(parentPhone || "").trim() || null,
          email: String(parentEmail || "").trim() || null,
          role: "ORTU",
          classId: targetClassId,
          assignedClass: finalClassName,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: created.id,
        schoolId: created.schoolId,
        classId: created.classId,
        name: created.name,
        nisn: created.nisn,
        username: created.username,
        className: created.className,
        parentName: created.parentName,
        parentPhone: created.parentPhone,
        parentEmail: created.parentEmail,
        address: created.address,
        gender: created.gender,
        qrCode: created.qrCode,
      },
      parentAccount: createParentAccount && finalUsername
        ? { username: finalUsername, password: plainPasswordUsed }
        : null,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
