import DefaultSecureLayout from '@/components/core/admin/default-secure-layout';
import UserConfirmation from '@/components/core/common/UserConfirmation';
import { getUserSession } from '@/lib/core/server/session';
import { redirect } from 'next/navigation';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getUserSession();

  if (!session) {
    redirect('/login');
  }

  return (
    <DefaultSecureLayout session={session}>
      {children}
      <UserConfirmation />
    </DefaultSecureLayout>
  );
}
