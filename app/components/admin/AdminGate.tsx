import { FiShield } from "react-icons/fi";

export function AdminGateLoading() {
  return <div className="min-h-screen animate-pulse bg-[#141614]" />;
}

export default function AdminGate({ subject }: { subject: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#141614] px-5 text-center text-white">
      <div>
        <FiShield className="mx-auto mb-4 text-4xl text-[#6B7280]" />
        <h1 className="text-2xl font-bold">Admin access required</h1>
        <p className="mt-2 text-sm text-[#9CA3AF]">
          Sign in with an administrator account to manage {subject}.
        </p>
      </div>
    </main>
  );
}
