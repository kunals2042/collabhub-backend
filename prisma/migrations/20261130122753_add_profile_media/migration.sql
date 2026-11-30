-- CreateTable
CREATE TABLE "profile_media" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profile_media_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "profile_media_userId_key" ON "profile_media"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "profile_media_publicId_key" ON "profile_media"("publicId");

-- AddForeignKey
ALTER TABLE "profile_media" ADD CONSTRAINT "profile_media_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
