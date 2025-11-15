"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import clsx from "classnames";
import type { TarotCardData } from "@/data/tarot";
import styles from "./tarot-card.module.css";

type TarotCardProps = {
  card: TarotCardData;
  orientation: "upright" | "reversed";
  label: string;
  helper?: string;
  revealDelay: number;
  slotPosition: string;
};

export function TarotCard({
  card,
  orientation,
  label,
  helper,
  revealDelay,
  slotPosition,
}: TarotCardProps) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), revealDelay);
    return () => clearTimeout(timer);
  }, [card.id, orientation, revealDelay]);

  const keywords = useMemo(() => card.keywords.slice(0, 3), [card.keywords]);

  return (
    <motion.div
      layout
      data-slot={slotPosition}
      data-revealed={revealed ? "true" : "false"}
      className={styles.cardSlot}
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -40 }}
      transition={{ duration: 0.6, ease: [0.25, 0.8, 0.25, 1], delay: revealDelay / 1000 }}
    >
      <div
        className={clsx(styles.cardContainer, {
          [styles.reversed]: orientation === "reversed",
        })}
      >
        <div
          className={clsx(styles.card, {
            [styles.isRevealed]: revealed,
            [styles.cardReversed]: orientation === "reversed",
          })}
        >
          <div className={clsx(styles.face, styles.front)}>
            <div className={styles.frontInner}>
              <div className={styles.header}>
                <span className={styles.arcana}>
                  {card.arcana === "major"
                    ? "Arcane majeur"
                    : `${card.suit ?? "Arcane mineur"}`}
                </span>
                <span className={styles.number}>
                  {card.arcana === "major" ? card.number : card.number}
                </span>
              </div>
              <div className={styles.titleContainer}>
                <h3 className={styles.title}>{card.name}</h3>
                <div className={styles.keywords}>
                  {keywords.map((word) => (
                    <span key={word} className={styles.keyword}>
                      {word}
                    </span>
                  ))}
                </div>
              </div>
              <p className={styles.description}>{card.description}</p>
              <div className={styles.footer}>
                <span className={styles.element}>
                  {card.element ?? "Essence"}
                </span>
                <span className={styles.orientation}>
                  {orientation === "reversed" ? "Renversee" : "Droite"}
                </span>
              </div>
            </div>
          </div>
          <div className={clsx(styles.face, styles.back)}>
            <div className={styles.backPattern} />
            <div className={styles.backGlyph}>Arcana Flux</div>
          </div>
        </div>
      </div>
      <div className={styles.caption}>
        <span className={styles.captionTitle}>{label}</span>
        {helper ? <span className={styles.captionHelper}>{helper}</span> : null}
      </div>
    </motion.div>
  );
}
