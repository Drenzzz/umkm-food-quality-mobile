import { Camera, CheckCircle2, Lightbulb, RotateCcw, SunMedium } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { Card, CardContent } from "@/components/ui/card"


const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
  }),
}

const tips = [
  {
    icon: SunMedium,
    title: "Cahaya rata",
    description: "Ambil foto dekat jendela atau tempat terang. Hindari bayangan keras di atas produk.",
    color: "bg-terracotta",
  },
  {
    icon: Camera,
    title: "Produk memenuhi frame",
    description: "Letakkan produk di tengah. Pastikan bentuk, warna, dan permukaan terlihat jelas.",
    color: "bg-sage",
  },
  {
    icon: RotateCcw,
    title: "Foto ulang bila blur",
    description: "Jika gambar goyang atau pecah, ambil ulang supaya hasil deteksi lebih stabil.",
    color: "bg-rose",
  },
  {
    icon: CheckCircle2,
    title: "Gunakan alas polos",
    description: "Pakai kertas atau meja polos agar model fokus pada produk, bukan latar belakang.",
    color: "bg-ink",
  },
]


export default function GuidePage() {
  return (
    <motion.div initial="hidden" animate="show" className="space-y-6 pb-32">
      <motion.section custom={0} variants={fadeUp} className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="h-1 w-8 bg-terracotta" />
          <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">Panduan Foto</span>
        </div>
        <h1 className="font-serif text-5xl leading-none text-ink">Biar model baca jelas</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Kualitas foto mempengaruhi hasil deteksi. Ikuti empat prinsip ini sebelum memotret produk.
        </p>
      </motion.section>

      <motion.section custom={1} variants={fadeUp}>
        <Card className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
          <div className="absolute inset-x-0 top-0 h-2 bg-sage" />
          <CardContent className="p-6 pt-8">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-cream shadow-brutal-xs">
                <Lightbulb className="h-6 w-6 text-terracotta" />
              </div>
              <div>
                <p className="font-semibold text-ink">Aturan cepat</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Satu produk, satu foto, cahaya terang, latar polos. Kalau ragu, foto ulang.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.section>

      <section className="grid gap-4">
        {tips.map((tip, index) => {
          const Icon = tip.icon
          return (
            <motion.div key={tip.title} custom={index + 2} variants={fadeUp}>
              <Card className="overflow-hidden rounded-[1.75rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
                <CardContent className="grid grid-cols-[56px_1fr] gap-4 p-4">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-ink ${tip.color} shadow-brutal-xs`}>
                    <Icon className="h-6 w-6 text-cream" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-ink">{tip.title}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{tip.description}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </section>
    </motion.div>
  )
}
