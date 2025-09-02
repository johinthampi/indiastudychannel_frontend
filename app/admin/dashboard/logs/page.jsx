import LogViewer from "@/components/LogViewer/LogViewer";

export default function LogsPage() {
  return (
    <main className="container mx-auto py-8">
      {/* <h1 className="text-3xl font-bold mb-6">System Logs</h1> */}
      <LogViewer />
    </main>
  );
}
