import { prisma } from "../src/lib/prisma";

interface NewStudentInput {
  nisn: string;
  name: string;
  birthPlaceDate: string;
  gender: "L" | "P";
  address: string;
  program: string;
  sppAmount: number;
}

const NEW_STUDENTS_SADJATI: NewStudentInput[] = [
  {
    nisn: "210",
    name: "ARSHAKA ALTHAF ALMALIK",
    birthPlaceDate: "JAKARTA, 15 JULI 2020",
    gender: "L",
    address: "Perum GRAHA ASRI RES 3 EXT CLUSTER ZERA 4 NO 10 Karawang Timur",
    program: "S3",
    sppAmount: 200000,
  },
  {
    nisn: "211",
    name: "ARSYILA MAKRIFATUNNISA",
    birthPlaceDate: "Karawang, 09 September 2023",
    gender: "P",
    address: "Perum SADJATI garden city Blok D8 no 12 Karawang timur",
    program: "S3",
    sppAmount: 200000,
  },
  {
    nisn: "212",
    name: "THIARA ALMAHYRA",
    birthPlaceDate: "Karawang, 10 Januari 2023",
    gender: "P",
    address: "Perum SADJATI garden city Blok D no 22 Karawang timur",
    program: "S3",
    sppAmount: 200000,
  },
  {
    nisn: "213",
    name: "SHANUM ARSYILA RUSDY",
    birthPlaceDate: "Garut, 29 November 2023",
    gender: "P",
    address: "Perum GMM Blok C3 no 3 Karawang timur",
    program: "S3",
    sppAmount: 200000,
  },
  {
    nisn: "214",
    name: "WILLYBRODUS",
    birthPlaceDate: "Karawang, 07 November 2020",
    gender: "L",
    address: "Perum Sadjati garden city Blok D7 no 30 Karawang timur",
    program: "S3",
    sppAmount: 200000,
  },
];

async function main() {
  const school = await prisma.school.findFirst({
    where: {
      OR: [
        { code: "sadjati" },
        { name: { contains: "Sadjati", mode: "insensitive" } },
      ],
    },
  });

  if (!school) {
    throw new Error("Sekolah Smart Kids Sadjati tidak ditemukan di database.");
  }

  const s3Class = await prisma.classRoom.findFirst({
    where: {
      schoolId: school.id,
      gradeLevel: "S3",
    },
  });

  const defaultClassName = s3Class?.name || "S3";
  const defaultClassId = s3Class?.id || null;

  console.log(`Target School: ${school.name} (${school.id})`);
  console.log(`Target S3 Class: ${defaultClassName} (${defaultClassId})`);

  for (const item of NEW_STUDENTS_SADJATI) {
    const existing = await prisma.student.findUnique({
      where: {
        schoolId_nisn: {
          schoolId: school.id,
          nisn: item.nisn,
        },
      },
      select: {
        id: true,
        name: true,
        nisn: true,
        className: true,
        parentName: true,
        parentPhone: true,
      },
    });

    if (existing) {
      console.log(
        `[SKIP - SUDAH ADA] NIM/NISN ${item.nisn}: ${existing.name} (Kelas: ${existing.className}, Ortu: ${existing.parentName} / ${existing.parentPhone})`
      );
      continue;
    }

    const created = await prisma.student.create({
      data: {
        schoolId: school.id,
        classId: defaultClassId,
        name: item.name,
        nisn: item.nisn,
        className: defaultClassName,
        gender: item.gender,
        qrCode: `STUDENT:${item.nisn}`,
        avatarUrl: "https://i.pravatar.cc/150",
        birthPlaceDate: item.birthPlaceDate,
        parentName: "-",
        parentPhone: "-",
        address: item.address,
      },
    });

    console.log(
      `[CREATED] NIM/NISN ${created.nisn}: ${created.name} (ID: ${created.id}, Kelas: ${created.className})`
    );
  }
}

main()
  .catch((err) => {
    console.error("Seeder error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
