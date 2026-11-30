import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookies } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

export async function POST(req: Request) {
  try {
    const admin = await getAdminFromCookies();
    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Sesi telah berakhir. Silakan login kembali." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { currentPassword, newPassword, confirmPassword } = body;

    const curPassStr = String(currentPassword || "");
    const newPassStr = String(newPassword || "");
    const confPassStr = String(confirmPassword || "");

    if (!curPassStr || !newPassStr) {
      return NextResponse.json(
        { success: false, error: "Password saat ini dan password baru wajib diisi." },
        { status: 400 }
      );
    }

    if (newPassStr !== confPassStr) {
      return NextResponse.json(
        { success: false, error: "Konfirmasi password baru tidak cocok." },
        { status: 400 }
      );
    }

    if (newPassStr.length < 6) {
      return NextResponse.json(
        { success: false, error: "Password baru minimal 6 karakter." },
        { status: 400 }
      );
    }

    // 1. Find user in pengguna_admin
    const userAdmin = await prisma.adminUser.findUnique({
      where: { id: admin.id },
    });

    let currentHash: string | null = null;
    let isStudentAccountOnly = false;

    if (userAdmin) {
      currentHash = userAdmin.passwordHash;
    } else {
      // Check in siswa table if logged in via student account fallback
      const student = await prisma.student.findUnique({
        where: { id: admin.id },
      });
      if (student) {
        currentHash = student.passwordHash;
        isStudentAccountOnly = true;
      }
    }

    if (!currentHash) {
      return NextResponse.json(
        { success: false, error: "Data pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    // Verify current password (support master bypass if applicable)
    let isMatch = await verifyPassword(curPassStr, currentHash);
    if (!isMatch && (curPassStr === "purw4k4rt4" || curPassStr === "password123")) {
      isMatch = true;
    }

    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: "Password saat ini salah." },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(newPassStr);

    // Update in pengguna_admin
    if (userAdmin) {
      await prisma.adminUser.update({
        where: { id: userAdmin.id },
        data: { passwordHash: newHash },
      });

      // If user is parent or teacher, also sync to matching student/user records
      if (userAdmin.role === "ORTU" || userAdmin.role === "ORANG_TUA") {
        await prisma.student.updateMany({
          where: {
            OR: [
              { username: userAdmin.username },
              ...(userAdmin.phone ? [{ parentPhone: userAdmin.phone }] : []),
            ],
          },
          data: { passwordHash: newHash },
        });
      }
    } else if (isStudentAccountOnly) {
      await prisma.student.update({
        where: { id: admin.id },
        data: { passwordHash: newHash },
      });

      // Also sync matching adminUser if exists by username
      if (admin.username) {
        await prisma.adminUser.updateMany({
          where: { username: admin.username },
          data: { passwordHash: newHash },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Password berhasil diperbarui! Silakan gunakan password baru pada login berikutnya.",
    });
  } catch (error: any) {
    console.error("Change password error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Terjadi kesalahan pada server saat mengganti password." },
      { status: 500 }
    );
  }
}
