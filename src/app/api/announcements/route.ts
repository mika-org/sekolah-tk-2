import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookies } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const admin = await getAdminFromCookies();
    const { searchParams } = new URL(req.url);
    const schoolId = searchParams.get("schoolId");
    const schoolCode = searchParams.get("schoolCode");

    const where: any = {};
    const conditions: any[] = [];

    // Filter by school
    if (schoolId && schoolId !== "ALL") {
      conditions.push({
        OR: [{ schoolId: schoolId }, { schoolId: null }],
      });
    } else if (schoolCode && schoolCode !== "ALL") {
      const school = await prisma.school.findUnique({ where: { code: schoolCode } });
      if (school) {
        conditions.push({
          OR: [{ schoolId: school.id }, { schoolId: null }],
        });
      }
    } else if (admin && admin.role !== "SUPER_ADMIN" && admin.role !== "ADMIN_PUSAT" && admin.schoolId) {
      conditions.push({
        OR: [{ schoolId: admin.schoolId }, { schoolId: null }],
      });
    }

    // Role-based visibility
    if (admin) {
      const roleUpper = (admin.role || "").toUpperCase();
      if (roleUpper === "ORTU" || roleUpper === "ORANG_TUA") {
        // Parents can see announcements targeted to 'Semua', 'Siswa', or 'Wali Murid'
        conditions.push({
          OR: [
            { targetRole: { equals: "Semua", mode: "insensitive" } },
            { targetRole: { equals: "Siswa", mode: "insensitive" } },
            { targetRole: { contains: "Ortu", mode: "insensitive" } },
            { targetRole: { contains: "Wali", mode: "insensitive" } },
          ],
        });
      } else if (roleUpper === "GURU") {
        conditions.push({
          OR: [
            { targetRole: { equals: "Semua", mode: "insensitive" } },
            { targetRole: { equals: "Guru", mode: "insensitive" } },
            { targetRole: { contains: "Pengajar", mode: "insensitive" } },
          ],
        });
      }
    }

    if (conditions.length > 0) {
      where.AND = conditions;
    }

    const announcements = await prisma.announcement.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { school: true },
    });
    return NextResponse.json({ success: true, data: announcements });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const admin = await getAdminFromCookies();
    if (!admin) {
      return NextResponse.json({ success: false, error: "Akses ditolak" }, { status: 401 });
    }

    const { schoolId, title, content, targetRole, sender, date } = await req.json();

    let targetSchoolId = schoolId || admin.schoolId;
    if (!targetSchoolId) {
      const defaultSchool = await prisma.school.findFirst({ orderBy: { orderIndex: "asc" } });
      targetSchoolId = defaultSchool?.id;
    }

    const announcement = await prisma.announcement.create({
      data: {
        schoolId: targetSchoolId,
        title,
        content,
        targetRole: targetRole || "Semua",
        sender: sender || admin.name || "Pengelola Sekolah",
        date: date || new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
      },
    });

    return NextResponse.json({ success: true, data: announcement });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
