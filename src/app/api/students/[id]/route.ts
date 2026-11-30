import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookies } from "@/lib/auth";
import { hashPassword } from "@/lib/password";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminFromCookies();
    if (!admin) {
      return NextResponse.json({ success: false, error: "Akses ditolak" }, { status: 401 });
    }

    const { id } = await params;
    const data = await req.json();

    const parentName = data.parentName || data.nama_orang_tua || "-";
    const parentPhone = data.parentPhone || data.telepon_orang_tua || "-";
    const parentEmail = data.parentEmail || data.email_orang_tua || null;
    const address = data.address || data.alamat || "-";
    const className = data.className || data.nama_kelas || "Kelas TK A";
    const classId = data.classId || data.id_kelas || null;
    const schoolId = data.schoolId || data.id_sekolah || null;

    // Check existing student
    const studentRes: any[] = await prisma.$queryRawUnsafe(
      `SELECT nama_pengguna, telepon_orang_tua, id_sekolah, id_kelas, nama_kelas FROM "siswa" WHERE "id" = $1 LIMIT 1`,
      id
    );
    if (studentRes.length === 0) {
      return NextResponse.json({ success: false, error: "Data siswa tidak ditemukan" }, { status: 404 });
    }
    const currentStudent = studentRes[0];
    const targetSchoolId = schoolId || currentStudent.id_sekolah;
    let finalClassId = classId;
    let finalClassName = className;

    // If school is changing, verify if class belongs to new school. If not, reset class to null.
    if (schoolId && schoolId !== currentStudent.id_sekolah) {
      if (finalClassId) {
        const clsCheck: any[] = await prisma.$queryRawUnsafe(
          `SELECT id, nama_kelas FROM "kelas" WHERE "id" = $1 AND "id_sekolah" = $2 LIMIT 1`,
          finalClassId,
          schoolId
        );
        if (clsCheck.length === 0) {
          finalClassId = null;
          finalClassName = "Belum Ada Kelas";
        }
      } else {
        finalClassId = null;
        finalClassName = "Belum Ada Kelas";
      }
    }

    // 1. Update Student table (siswa)
    await prisma.$executeRawUnsafe(
      `UPDATE "siswa" SET 
        "nama" = $1, 
        "nisn" = $2, 
        "nama_kelas" = $3, 
        "id_kelas" = $4,
        "jenis_kelamin" = $5, 
        "url_avatar" = $6, 
        "tempat_tanggal_lahir" = $7, 
        "nama_orang_tua" = $8, 
        "telepon_orang_tua" = $9, 
        "email_orang_tua" = $10,
        "alamat" = $11, 
        "persentase_kehadiran" = $12, 
        "rata_rata_nilai" = $13, 
        "nilai_harian" = $14,
        "nilai_semester" = $15,
        "bobot_harian" = $16,
        "bobot_semester" = $17,
        "id_sekolah" = $18,
        "diperbarui_pada" = NOW() 
       WHERE "id" = $19`,
      data.name,
      data.nisn,
      finalClassName,
      finalClassId,
      data.gender || "L",
      data.avatarUrl || "https://i.pravatar.cc/150",
      data.birthPlaceDate || "-",
      parentName,
      parentPhone,
      parentEmail,
      address,
      data.attendanceRate !== undefined && data.attendanceRate !== null && !isNaN(Number(data.attendanceRate)) ? Number(data.attendanceRate) : 0.0,
      data.averageGrade !== undefined && data.averageGrade !== null && !isNaN(Number(data.averageGrade)) ? Number(data.averageGrade) : 0.0,
      data.dailyGrade !== undefined && data.dailyGrade !== null && !isNaN(Number(data.dailyGrade)) ? Number(data.dailyGrade) : 0.0,
      data.semesterGrade !== undefined && data.semesterGrade !== null && !isNaN(Number(data.semesterGrade)) ? Number(data.semesterGrade) : 0.0,
      data.dailyWeight !== undefined && data.dailyWeight !== null ? Number(data.dailyWeight) : 40.0,
      data.semesterWeight !== undefined && data.semesterWeight !== null ? Number(data.semesterWeight) : 60.0,
      targetSchoolId,
      id
    );

    // 2. Also sync linked parent user in pengguna_admin if student has a linked parent user
    const username = currentStudent.nama_pengguna;
    const oldPhone = currentStudent.telepon_orang_tua;
    await prisma.$executeRawUnsafe(
      `UPDATE "pengguna_admin" SET "nama" = $1, "telepon" = $2, "email" = $3, "id_sekolah" = $4, "diperbarui_pada" = NOW() WHERE ("nama_pengguna" = $5 AND "peran" = 'ORANG_TUA') OR ("telepon" = $6 AND "peran" = 'ORANG_TUA')`,
      parentName,
      parentPhone,
      parentEmail,
      targetSchoolId,
      username || "",
      oldPhone || parentPhone
    );

    // 3. Update password if provided
    if (typeof data.password === "string" && data.password.trim() !== "") {
      const newHash = await hashPassword(data.password.trim());
      await prisma.$executeRawUnsafe(
        `UPDATE "siswa" SET "kata_sandi_hash" = $1 WHERE "id" = $2`,
        newHash,
        id
      );
      if (studentRes.length > 0) {
        const username = studentRes[0].nama_pengguna;
        const oldPhone = studentRes[0].telepon_orang_tua;
        await prisma.$executeRawUnsafe(
          `UPDATE "pengguna_admin" SET "kata_sandi_hash" = $1, "diperbarui_pada" = NOW() WHERE ("nama_pengguna" = $2 AND "peran" = 'ORANG_TUA') OR ("telepon" = $3 AND "peran" = 'ORANG_TUA')`,
          newHash,
          username || "",
          oldPhone || parentPhone
        );
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        id,
        schoolId: targetSchoolId,
        name: data.name,
        nisn: data.nisn,
        className: finalClassName,
        classId: finalClassId,
        gender: data.gender,
        parentName,
        parentPhone,
        parentEmail,
        address,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminFromCookies();
    if (!admin) {
      return NextResponse.json({ success: false, error: "Akses ditolak" }, { status: 401 });
    }

    const { id } = await params;
    await prisma.student.delete({ where: { id } });

    return NextResponse.json({ success: true, message: "Data murid dihapus" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
