-- DropForeignKey
ALTER TABLE "user_oauth_accounts" DROP CONSTRAINT "user_oauth_accounts_userId_fkey";

-- AddForeignKey
ALTER TABLE "user_oauth_accounts" ADD CONSTRAINT "user_oauth_accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
