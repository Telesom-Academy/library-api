-- CreateEnum
CREATE TYPE "Role" AS ENUM ('MEMBER', 'LIBRARIAN');

-- AlterTable
-- Existing members get an empty password hash so the column can be NOT NULL.
-- They can't log in until a librarian resets them (or you re-seed the database).
ALTER TABLE "Member" ADD COLUMN "passwordHash" TEXT NOT NULL DEFAULT '',
ADD COLUMN "role" "Role" NOT NULL DEFAULT 'MEMBER';
ALTER TABLE "Member" ALTER COLUMN "passwordHash" DROP DEFAULT;
