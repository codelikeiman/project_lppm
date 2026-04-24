import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, RoleName } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";

neonConfig.fetchConnectionCache = true;

const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding...");

  // 1. Create roles
  const roleNames: RoleName[] = [
    "admin",
    "ketua_prpm",
    "dosen",
    "reviewer",
    "mahasiswa",
  ];
  const roles: Record<string, { id: number }> = {};

  for (const name of roleNames) {
    const role = await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    roles[name] = role;
    console.log(`  ✔ Role: ${name}`);
  }

  // 2. Helper
  const createUser = async (
    email: string,
    name: string,
    password: string,
    extra: object,
    roleNames: RoleName[],
  ) => {
    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        name,
        fullName: `${name}, S.Kom, M.Kom`,
        password: hashed,
        status: "approved",
        ...extra,
        roles: {
          create: roleNames.map((r) => ({ roleId: roles[r].id })),
        },
      },
    });
    console.log(`  ✔ User [${roleNames.join(",")}]: ${email}`);
    return user;
  };

  // 3. Admin
  await createUser("admin@example.com", "Admin Super", "12345678", {}, [
    "admin",
  ]);

  // 4. Ketua PRPM
  await createUser("ketuaprpm@example.com", "Ketua PRPM", "prpm1582004", {}, [
    "ketua_prpm",
  ]);

  // 5. Dosen (juga reviewer)
  for (let i = 1; i <= 10; i++) {
    const assignedRoles: RoleName[] =
      i === 1 ? ["dosen", "reviewer"] : ["dosen"];
    await createUser(
      `dosen${i}@example.com`,
      `Dosen ${i}`,
      "dosen123",
      {
        nidn: `100000000${i}`.slice(-10),
        programStudi: i % 2 === 0 ? "Sistem Informasi" : "Sistem Komputer",
        institusi: "Universitas Contoh",
      },
      assignedRoles,
    );
  }

  // 6. Reviewer
  for (let i = 1; i <= 3; i++) {
    await createUser(
      `reviewer${i}@example.com`,
      `Reviewer ${i}`,
      "reviewer123",
      {},
      ["reviewer"],
    );
  }

  // 7. Mahasiswa
  for (let i = 1; i <= 5; i++) {
    await createUser(
      `mahasiswa${i}@example.com`,
      `Mahasiswa ${i}`,
      "mhs123456",
      {
        nim: `2021000${i}`.padStart(10, "0"),
        prodi: i % 2 === 0 ? "Sistem Informasi" : "Sistem Komputer",
      },
      ["mahasiswa"],
    );
  }

  console.log("\n✅ Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
