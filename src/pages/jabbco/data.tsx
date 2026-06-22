import { Copy, Download, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useJabbco } from "@/contexts/JabbcoContext";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function JabbcoDataPage() {
  const { scrapePayload, resetDemo } = useJabbco();
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const json = JSON.stringify(scrapePayload, null, 2);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cd-jabbco-relationships.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (window.confirm("Reset all demo data? Customers, suppliers, and notes will return to the sample set.")) {
      resetDemo();
      toast({ title: "Demo reset", description: "Sample data restored." });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#2e3192]">Export relationships</h1>
        <p className="text-[#1a1f4e]/65 mt-2 max-w-2xl">
          Download customer and supplier notes from this session. Use Excel for pricing — export relationships here when needed.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={handleCopy} variant="outline" className="gap-2">
          <Copy className="w-4 h-4" />
          {copied ? "Copied!" : "Copy JSON"}
        </Button>
        <Button onClick={handleDownload} className="bg-[#2e3192] hover:bg-[#252878] text-white gap-2">
          <Download className="w-4 h-4" />
          Download JSON
        </Button>
        <Button onClick={handleReset} variant="outline" className="gap-2 text-[#d14b3b] border-[#d14b3b]/30">
          <RotateCcw className="w-4 h-4" />
          Reset demo data
        </Button>
      </div>

      <div className="rounded-xl border border-[#d8dce8] bg-white overflow-hidden">
        <div className="px-5 py-3 border-b border-[#d8dce8] bg-[#f4f6f9] text-sm text-[#1a1f4e]/60">
          {scrapePayload.customers.length} customers · {scrapePayload.suppliers.length} suppliers · updated {new Date(scrapePayload.updatedAt).toLocaleString()}
        </div>
        <pre className="p-5 text-xs overflow-x-auto text-[#1a1f4e]/80 max-h-[60vh]">{json}</pre>
      </div>
    </div>
  );
}
