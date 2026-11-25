export const dynamic = 'force-dynamic'

import Link from 'next/link'
import Image from 'next/image'
import { ShieldCheck } from 'lucide-react'
import CountdownTimer from '@/components/CountdownTimer'
import HeroCTA from '@/components/HeroCTA'
import HowItWorks from '@/components/HowItWorks'
import UpcomingEvents from '@/components/UpcomingEvents'
import WhyChooseUs from '@/components/WhyChooseUs'
import { createClient } from '@/lib/supabase/server'
import styles from './page.module.css'

export default async function LandingPage() {
  // Fetch slot 1 date from config (fallback to September 21, 1:00 PM IST)
  const supabase = await createClient()
  const { data: configRows } = await supabase
    .from('config')
    .select('key, value')
    .in('key', ['first_slot_date', 'grand_finals_date', 'cycle_start_date', 'cycle_end_date'])

  const config: Record<string, string> = {}
  configRows?.forEach(row => { config[row.key] = row.value })

  const firstSlotDate = config.first_slot_date || '2026-09-21T13:00:00+05:30'

  return (
    <main>
        {/* ── HERO ── */}
        <section className={styles.hero}>
          <div className={styles.heroOverlay} />
          <div className={styles.heroGrid} />
          <div className={styles.heroContainer}>
            <div className={styles.heroContent}>
              {/* Logo above heading */}
              <div className={styles.heroLogoWrapper}>
                <Image
                  src="/images/bgqslogo.png"
                  alt="BGQS Qualifier Series"
                  width={720}
                  height={240}
                  className={styles.heroLogoImg}
                  priority
                />
              </div>

              <h1 className={styles.heroTitle}>
                BATTLEGROUND<br />
                <span className={styles.goldText}>QUALIFIER SERIES</span>
              </h1>
              <p className={styles.heroSubtitle}>WEEK 1</p>
              <p className={styles.heroDesc}>
                India's 100% skill-based competitive esports league for BGMI mobile players. Match outcomes and rankings are determined strictly by in-game performance, eliminations, and placement points, not chance. Compete from home, grind the Season 1 leaderboard, and qualify for the Grand Finals.
              </p>

              {/* Countdown timer block */}
              <CountdownTimer targetDate={firstSlotDate} />

              {/* Action buttons */}
              <HeroCTA />
            </div>
          </div>
        </section>

        {/* ── UPCOMING EVENTS SECTION ── */}
        <UpcomingEvents />

        {/* ── WHY CHOOSE US SECTION ── */}
        <WhyChooseUs />

        {/* ── SKILL-BASED GAMING DISCLAIMER BANNER ── */}
        <section className={styles.skillSection}>
          <div className="container">
            <div className={styles.skillBar}>
              <div className={styles.skillContent}>
                <ShieldCheck size={20} color="#fbbf24" className={styles.skillIcon} />
                <p className={styles.skillText}>
                  <strong className={styles.skillHighlight}>Skill-Based Esports:</strong> Match results &amp; rankings are 100% determined by player performance, eliminations &amp; placement: strictly not chance.
                </p>
              </div>
              <Link href="/fair-play" className={styles.fairPlayBtn}>
                Fair Play Policy →
              </Link>
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS SECTION ── */}
        <HowItWorks />
    </main>
  )
}
