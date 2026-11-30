import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookies } from "@/lib/auth";
import { generateTemporaryPassword, hashPassword } from "@/lib/password";
import { prepareOrderForInsert, handleOrderOnUpdate } from "@/lib/order-helper";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const schoolId = searchParams.get("schoolId");
    const schoolCode = searchParams.get("schoolCode");

    let query = `
      SELECT 
        g.id, 
        g."id_sekolah" as "schoolId", 
        g."id_kelas" as "classId",
        g."nama" as name, 
        g."jabatan" as role, 
        g."kelas_ditugaskan" as "assignedClass", 
        g."email" as email,
        g."telepon" as phone,
        g."kode_qr" as "qrCode", 
        g."url_foto" as "photoUrl", 
        g."url_foto" as "url_foto", 
        g."bio" as bio, 
        g."pendidikan" as education, 
        g."urutan" as "orderIndex", 
        g."dibuat_pada" as "createdAt", 
        g."diperbarui_pada" as "updatedAt",
        json_build_object('id', k.id, 'name', k.nama_kelas) as "classRoom",
        json_build_object('id', s.id, 'code', s.kode, 'name', s.nama) as school
      FROM "guru" g
      LEFT JOIN "kelas" k ON g."id_kelas" = k.id
      LEFT JOIN "sekolah" s ON g."id_sekolah" = s.id
    `;

    let effectiveSchoolId = schoolId;
    const adminUser = await getAdminFromCookies();
    if (adminUser && adminUser.role !== "SUPER_ADMIN" && adminUser.role !== "ADMIN_PUSAT" && adminUser.schoolId) {
      effectiveSchoolId = adminUser.schoolId;
    }

    const whereConditions: string[] = [];
    if (effectiveSchoolId && effectiveSchoolId !== "ALL") {
      whereConditions.push(`g."id_sekolah" = '${effectiveSchoolId}'`);
    } else if (schoolCode && schoolCode !== "ALL") {
      whereConditions.push(`s."kode" = '${schoolCode}'`);
    }

    if (whereConditions.length > 0) {
      query += ` WHERE ` + whereConditions.join(" AND ");
    }
    query += ` ORDER BY g."urutan" ASC, g."nama" ASC`;

    const teachers: any[] = await prisma.$queryRawUnsafe(query);
    const formatted = teachers.map((t: any) => ({
      ...t,
      qrCode: t.qrCode || `TEACHER:${t.id}`,
    }));

    return NextResponse.json({ success: true, data: formatted });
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

    const { id, schoolId, classId, name, role, assignedClass, email, phone, photoUrl, bio, education, orderIndex } = await req.json();

    let targetSchoolId = schoolId || admin.schoolId;
    if (!targetSchoolId) {
      const defaultSchool: any[] = await prisma.$queryRawUnsafe(`SELECT id FROM "sekolah" ORDER BY "urutan" ASC LIMIT 1`);
      targetSchoolId = defaultSchool[0]?.id;
    }

    if (!targetSchoolId) {
      return NextResponse.json({ success: false, error: "Sekolah tidak ditemukan" }, { status: 400 });
    }

    if (id) {
      // Update existing teacher
      const effectiveOrder = await handleOrderOnUpdate(
        "teachers",
        targetSchoolId,
        id,
        Number(orderIndex) || 1
      );

      await prisma.$executeRawUnsafe(
        `UPDATE "guru" SET "nama" = $1, "jabatan" = $2, "kelas_ditugaskan" = $3, "id_kelas" = $4, "email" = $5, "telepon" = $6, "url_foto" = $7, "bio" = $8, "pendidikan" = $9, "urutan" = $10, "diperbarui_pada" = NOW() WHERE "id" = $11`,
        name,
        role,
        assignedClass || null,
        classId || null,
        email || null,
        phone || null,
        photoUrl || "/images/teacher_default.png",
        bio || null,
        education || null,
        effectiveOrder,
        id
      );

      // Also update linked AdminUser if role GURU
      await prisma.$executeRawUnsafe(
        `UPDATE "pengguna_admin" SET "kelas_ditugaskan" = $1, "id_kelas" = $2, "email" = $3, "telepon" = $4 WHERE "nama" = $5`,
        assignedClass || null,
        classId || null,
        email || null,
        phone || null,
        name
      );

      return NextResponse.json({ success: true, data: { id, name, role, assignedClass, email, phone } });
    }

    const effectiveOrder = await prepareOrderForInsert(
      "teachers",
      targetSchoolId,
      Number(orderIndex) || 0
    );

    const res: any[] = await prisma.$queryRawUnsafe(
      `INSERT INTO "guru" ("id", "id_sekolah", "id_kelas", "nama", "jabatan", "kelas_ditugaskan", "email", "telepon", "kode_qr", "url_foto", "bio", "pendidikan", "urutan", "dibuat_pada", "diperbarui_pada") VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW(), NOW()) RETURNING id`,
      targetSchoolId,
      classId || null,
      name,
      role,
      assignedClass || null,
      email || null,
      phone || null,
      `TEACHER:${Date.now()}`,
      photoUrl || "/images/teacher_default.png",
      bio || null,
      education || null,
      effectiveOrder
    );

    const createdId = res[0].id;
    await prisma.$executeRawUnsafe(`UPDATE "guru" SET "kode_qr" = $1 WHERE "id" = $2`, `TEACHER:${createdId}`, createdId);

    // Auto-generate AdminUser login account for new teacher
    const autoUsername = `guru_${name.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
    const autoPassword = generateTemporaryPassword("Guru");
    const autoPasswordHash = await hashPassword(autoPassword);
    try {
      const existingUser: any[] = await prisma.$queryRawUnsafe(
        `SELECT id FROM "pengguna_admin" WHERE "nama" = $1 OR "nama_pengguna" = $2 LIMIT 1`,
        name,
        autoUsername
      );

      if (existingUser.length === 0) {
        await prisma.$executeRawUnsafe(
          `INSERT INTO "pengguna_admin" ("id", "id_sekolah", "id_kelas", "nama", "nama_pengguna", "kata_sandi_hash", "peran", "kelas_ditugaskan", "email", "telepon", "dibuat_pada", "diperbarui_pada") 
           VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, 'GURU', $6, $7, $8, NOW(), NOW())`,
          targetSchoolId,
          classId || null,
          name,
          autoUsername,
          autoPasswordHash,
          assignedClass || null,
          email || null,
          phone || null
        );
      }
    } catch (accErr) {
      console.warn("Auto generate teacher account warning:", accErr);
    }

    return NextResponse.json({
      success: true,
      data: {
        id: createdId,
        schoolId: targetSchoolId,
        name,
        role,
        assignedClass: assignedClass || null,
        email: email || null,
        phone: phone || null,
        qrCode: `TEACHER:${createdId}`,
        autoAccount: {
          username: autoUsername,
          password: autoPassword,
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
