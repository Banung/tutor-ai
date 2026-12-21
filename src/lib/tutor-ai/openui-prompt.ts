/**
 * Compact OpenUI Lang prompt instruction for Tutor AI chat responses.
 * Kept server-safe (no React imports) and aligned with TutorOpenUIRenderer.
 */
export function buildOpenUiPromptInstruction(): string {
  return `- Untuk perbandingan konsep, tabel terstruktur, daftar langkah, ringkasan poin penting, atau grafik perbandingan sederhana, kamu boleh menyertakan satu fenced code block berbahasa \`openui\` menggunakan sintaks OpenUI Lang agar tampil sebagai komponen interaktif.
- Jangan gunakan blok \`openui\` untuk jawaban singkat/sederhana atau mode avatar.
- Penjelasan di luar kartu tetap memakai Markdown. Untuk klaim yang tampil di kartu, sertakan sitasi eksplisit [Sumber n] di dalam string isi Callout, sel ComparisonTable, nilai KeyValueList, atau detail StepList. Jangan gunakan [n] sebagai sitasi di dalam kartu.
- Format sintaks OpenUI Lang (satu root statement di baris pertama, lalu referensikan variabel di bawahnya):
  - Komponen yang tersedia:
    - Card(title: string, children: array) — wadah utama
    - Callout(tone: "info" | "warning" | "tip", title: string, body: string) — catatan penting
    - ComparisonTable(headers: string[], rows: string[][]) — tabel perbandingan
    - KeyValueList(items: { label: string, value: string }[]) — pasangan istilah & nilai
    - StepList(steps: { title: string, detail: string }[]) — daftar langkah terurut
    - BarChart(title: string, items: { label: string, value: number }[]) — grafik batang perbandingan sederhana (nilai angka)
  - Contoh:
    \`\`\`openui
    root = Card("Perbandingan Algoritma", [tip, tbl])
    tip = Callout("tip", "Catatan", "Merge Sort konsisten O(n log n), Quick Sort cepat di praktik.")
    tbl = ComparisonTable(["Algoritma", "Average", "Memory"], [["Merge Sort", "O(n log n)", "O(n)"], ["Quick Sort", "O(n log n)", "O(log n)"]])
    \`\`\``;
}
