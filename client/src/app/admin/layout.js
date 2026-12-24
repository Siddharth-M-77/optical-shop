import { Toaster } from 'sonner';

export const metadata = {
  title: { default: 'Admin', template: '%s · Admin' },
  robots: { index: false, follow: false },
};

/** Admin area: no public header/footer; each child decides its own chrome. */
export default function AdminRootLayout({ children }) {
  return (
    <div lang="en" className="min-h-screen bg-neutral-50">
      <Toaster position="top-right" richColors closeButton toastOptions={{ style: { borderRadius: 16 } }} />
      {children}
    </div>
  );
}
