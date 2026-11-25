import { Tv, Trophy, Award, BarChart3, ShieldCheck, Swords } from 'lucide-react'
import styles from './WhyChooseUs.module.css'

const PERKS = [
  {
    icon: Tv,
    title: 'Live Streamed with Dedicated Caster',
    desc: 'Every Finals match is broadcast live with a dedicated esports caster.',
  },
  {
    icon: Trophy,
    title: '₹1,500 Prize Pool + Physical Trophy',
    desc: 'Compete for a ₹1,500 weekly prize pool and an official physical trophy.',
  },
  {
    icon: Award,
    title: 'Free BGQS Season 2 Semifinal Slot',
    desc: 'The weekly champion earns a free direct semifinal slot in BGQS Season 2.',
  },
  {
    icon: BarChart3,
    title: 'Published Standings & Team Profiles',
    desc: 'All match scores, standings, and team photographs are featured on the website.',
  },
  {
    icon: Swords,
    title: 'Saturday Group Stage, Sunday Finals',
    desc: '4 Group Stage matches on Saturday and 6 Grand Finals matches on Sunday.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent & Verified Organization',
    desc: 'Secure Razorpay entry payments, clear rules, and fair-play enforcement.',
  },
]

export default function WhyChooseUs() {
  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.header}>
          <span className={styles.eyebrow}>TOURNAMENT PERKS</span>
          <h2 className={styles.title}>Why Choose Us?</h2>
        </div>

        <div className={styles.grid}>
          {PERKS.map((perk) => {
            const Icon = perk.icon
            return (
              <div key={perk.title} className={styles.card}>
                <div className={styles.iconWrap}>
                  <Icon size={20} color="#fbbf24" />
                </div>
                <div className={styles.body}>
                  <h3 className={styles.cardTitle}>{perk.title}</h3>
                  <p className={styles.cardDesc}>{perk.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
