import Image from "next/image";

export default function Home() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="mb-4">Temporary directory cuz annoying to change url manually</h1>
        <a href="/dashboard" className="text-blue-500 hover:underline">
          Go to Dashboard →
        </a>
      </div>
    </div>
  );
}
