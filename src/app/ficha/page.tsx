import FichaCliente from "@/components/ficha/FichaCliente";

export default function FichaPage() {
  return (
    <main className="min-h-screen bg-[#07070a] p-6 text-white">
      <header className="mx-auto max-w-3xl border-b border-white/10 pb-5">
        <p className="text-sm font-medium text-teal-400">
          Entorno educativo · Datos ficticios
        </p>
        <h1 className="mt-2 text-2xl font-bold">
          Gestión de clientes
        </h1>
      </header>

      <section className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#141418] p-6">
        <div>
          <p className="text-lg font-semibold">Usuario de prueba</p>
          <p className="text-sm text-gray-400">PRUEBA-001</p>
        </div>

        <FichaCliente />
      </section>
    </main>
  );
}
