'use client'

import React, { useRef } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import styles from './UpcomingEvents.module.css'

export interface UpcomingEvent {
  id: string
  title: string
  entryType: string
  dates: string
  badge: string
  image: string
  accent: 'gold' | 'blue' | 'crimson' | 'emerald'
}

const PLACEHOLDER_EVENTS: UpcomingEvent[] = [
  {
    id: 'event-1',
    title: 'BGQS WEEK 1',
    entryType: 'Open',
    dates: '5–6 Dec 2026',
    badge: 'WEEK 01',
    image: '/images/bgqsweek1.jpg',
    accent: 'gold',
  },
  {
    id: 'event-2',
    title: 'BGQS WEEK 2',
    entryType: 'Open',
    dates: '12–13 Dec 2026',
    badge: 'WEEK 02',
    image: '/images/comingsoon.png',
    accent: 'blue',
  },
  {
    id: 'event-3',
    title: 'BGQS WEEK 3',
    entryType: 'Open',
    dates: '19–20 Dec 2026',
    badge: 'WEEK 03',
    image: '/images/comingsoon.png',
    accent: 'crimson',
  },
  {
    id: 'event-4',
    title: 'BGQS WEEK 4',
    entryType: 'Open',
    dates: '26–27 Dec 2026',
    badge: 'WEEK 04',
    image: '/images/comingsoon.png',
    accent: 'emerald',
  },
]

export default function UpcomingEvents({
  events = PLACEHOLDER_EVENTS,
}: {
  events?: UpcomingEvent[]
}) {
  const trackRef = useRef<HTMLDivElement>(null)

  const scrollByCard = (direction: 'left' | 'right') => {
    const el = trackRef.current
    if (!el) return
    const offset = Math.max(280, el.clientWidth * 0.6)
    el.scrollBy({
      left: direction === 'left' ? -offset : offset,
      behavior: 'smooth',
    })
  }

  return (
    <section className={styles.section} aria-labelledby="upcoming-events-heading">
      <div className="container">
        <h2 id="upcoming-events-heading" className={styles.heading}>
          UPCOMING EVENTS
        </h2>

        <div ref={trackRef} className={styles.track}>
          {events.map((event) => (
            <article key={event.id} className={styles.card}>
              <div className={styles.artwork}>
                <Image
                  src={event.image}
                  alt={event.title}
                  fill
                  sizes="(max-width: 768px) 80vw, 25vw"
                  style={{ objectFit: 'cover' }}
                />
                <span className={styles.badge}>{event.badge}</span>
              </div>

              <div className={styles.body}>
                <h3 className={styles.title}>{event.title}</h3>
                <p className={styles.entryType}>{event.entryType}</p>

                <div className={styles.meta}>
                  <span className={styles.metaLabel}>Dates</span>
                  <span className={styles.metaValue}>{event.dates}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className={styles.navRow}>
          <button
            type="button"
            className={styles.navBtn}
            onClick={() => scrollByCard('left')}
            aria-label="Scroll upcoming events left"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className={styles.navBtn}
            onClick={() => scrollByCard('right')}
            aria-label="Scroll upcoming events right"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  )
}
