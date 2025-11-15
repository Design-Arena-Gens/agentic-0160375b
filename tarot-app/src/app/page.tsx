"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import styles from "./page.module.css";
import { DEFAULT_SPREAD, SPREADS, getSpreadById, type SpreadDefinition, type SpreadType } from "@/data/spreads";
import { TAROT_DECK } from "@/data/tarot";
import {
  createSeededRandom,
  nextOrientation,
  pickWithRandom,
  shuffleWithSeed,
} from "@/utils/random";
import { TarotCard } from "@/components/tarot-card";

type DrawnCard = {
  slot: SpreadDefinition["slots"][number];
  card: (typeof TAROT_DECK)[number];
  orientation: "upright" | "reversed";
};

const initialSeed = () =>
  `flux-${new Date().toISOString().slice(0, 10)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;

export default function Home() {
  const [seed, setSeed] = useState<string>(() => initialSeed());
  const [spreadId, setSpreadId] = useState<SpreadType>(DEFAULT_SPREAD);
  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>(() => {
    const spread = getSpreadById(DEFAULT_SPREAD);
    const random = createSeededRandom(`${seed}-${DEFAULT_SPREAD}`);
    const picks = pickWithRandom(TAROT_DECK, spread.slots.length, random);
    return spread.slots.map((slot, index) => ({
      slot,
      card: picks[index],
      orientation: nextOrientation(random),
    }));
  });
  const [isShuffling, setIsShuffling] = useState(false);
  const [drawVersion, setDrawVersion] = useState(0);
  const shuffleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { resolvedTheme, setTheme } = useTheme();

  const currentSpread = useMemo(() => {
    const spread = SPREADS.find((item) => item.id === spreadId);
    return spread ?? SPREADS[0];
  }, [spreadId]);

  const normalizedSeed = useMemo(() => {
    const trimmed = seed.trim();
    return trimmed.length > 0 ? trimmed : "arcana-flux";
  }, [seed]);

  const deckPreview = useMemo(
    () =>
      shuffleWithSeed(
        TAROT_DECK,
        `${normalizedSeed}-${spreadId}-${drawVersion}`
      ).slice(0, 16),
    [normalizedSeed, spreadId, drawVersion]
  );

  const handleDraw = useCallback(() => {
      const random = createSeededRandom(`${normalizedSeed}-${spreadId}`);
      const picks = pickWithRandom(
        TAROT_DECK,
        currentSpread.slots.length,
        random
      );

      const mapped: DrawnCard[] = currentSpread.slots.map((slot, index) => {
        const card = picks[index];
        return {
          slot,
          card,
          orientation: nextOrientation(random),
        };
      });

      setIsShuffling(true);
      setDrawnCards([]);
      if (shuffleTimeoutRef.current) {
        clearTimeout(shuffleTimeoutRef.current);
      }
      shuffleTimeoutRef.current = setTimeout(() => {
        setDrawnCards(mapped);
        setDrawVersion((version) => version + 1);
        setIsShuffling(false);
      }, 420);
    },
    [currentSpread.slots, normalizedSeed, spreadId]
  );

  useEffect(() => {
    return () => {
      if (shuffleTimeoutRef.current) {
        clearTimeout(shuffleTimeoutRef.current);
      }
    };
  }, []);

  const handleRandomSeed = () => {
    const nextSeed = `flux-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    setSeed(nextSeed);
  };

  const toggleTheme = () => {
    const nextTheme = (resolvedTheme ?? "dark") === "dark" ? "light" : "dark";
    setTheme(nextTheme);
  };

  return (
    <div className={styles.page}>
      <div className={styles.backdrop} />
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>Arcana Flux</span>
          <span className={styles.brandTag}>
            Tarot de Marseille immersive experience
          </span>
        </div>
        <button
          type="button"
          className={styles.themeToggle}
          onClick={toggleTheme}
          aria-label="Basculer le theme"
        >
          <span className={styles.themeIcon}>
            {(resolvedTheme ?? "dark") === "dark" ? "☀" : "☾"}
          </span>
          <span className={styles.themeLabel}>
            {(resolvedTheme ?? "dark") === "dark" ? "Mode clair" : "Mode sombre"}
          </span>
        </button>
      </header>
      <main className={styles.main}>
        <section className={styles.hero}>
          <div>
            <p className={styles.heroKicker}>Tirage inspire Tarot de Marseille</p>
            <h1 className={styles.heroTitle}>
              Activez un chemin mystique, explorez vos arcs narratifs.
            </h1>
            <p className={styles.heroSubtitle}>
              Selectionnez un rituel de tirage, fixez une seed pour reproduire
              vos tirages, laissez les cartes se devoiler avec fluidite.
            </p>
          </div>
          <div className={styles.heroMeta}>
            <div>
              <span className={styles.metaHeading}>Seed courante</span>
              <span className={styles.metaValue}>{normalizedSeed}</span>
            </div>
            <div>
              <span className={styles.metaHeading}>Disposition</span>
              <span className={styles.metaValue}>{currentSpread.name}</span>
            </div>
          </div>
        </section>

        <section className={styles.controls}>
          <div className={styles.spreadHeader}>
            <h2>Choisissez votre tirage</h2>
            <p>{currentSpread.description}</p>
          </div>
          <div className={styles.spreadButtons}>
            {SPREADS.map((spread) => (
              <button
                key={spread.id}
                type="button"
                className={`${styles.spreadButton} ${
                  spread.id === spreadId ? styles.spreadButtonActive : ""
                }`}
                onClick={() => setSpreadId(spread.id)}
              >
                <span className={styles.spreadName}>{spread.name}</span>
                <span className={styles.spreadSummary}>
                  {spread.slots.length} cartes
                </span>
              </button>
            ))}
          </div>
          <div className={styles.seedControls}>
            <label htmlFor="seed-input" className={styles.seedLabel}>
              Seed deterministe
            </label>
            <div className={styles.seedInputGroup}>
              <input
                id="seed-input"
                value={seed}
                onChange={(event) => setSeed(event.target.value)}
                className={styles.seedInput}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="none"
              />
              <div className={styles.seedButtons}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={handleRandomSeed}
                >
                  Seed aleatoire
                </button>
                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={() => handleDraw()}
                  disabled={isShuffling}
                >
                  {isShuffling ? "Melange..." : "Tirer les cartes"}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.boardSection}>
          <div className={styles.boardBackground}>
            {deckPreview.map((card, index) => (
              <div
                key={`${card.id}-${index}`}
                className={styles.previewCard}
                style={{
                  transform: `rotate(${(index % 2 === 0 ? 1 : -1) * (5 + index)}deg) translateY(${
                    (index % 3) * 6
                  }px)`,
                  zIndex: index,
                }}
              >
                <span>{card.name}</span>
              </div>
            ))}
          </div>

          <div className={styles.board} data-spread={spreadId}>
            <AnimatePresence mode="sync">
              {drawnCards.map((item, index) => (
                <TarotCard
                  key={`${item.slot.id}-${item.card.id}-${item.orientation}`}
                  card={item.card}
                  orientation={item.orientation}
                  label={item.slot.label}
                  helper={item.slot.helper}
                  slotPosition={item.slot.position}
                  revealDelay={isShuffling ? 120 + index * 180 : index * 160}
                />
              ))}
            </AnimatePresence>
          </div>
          <AnimatePresence>
            {isShuffling ? (
              <motion.div
                className={styles.shuffleBanner}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <span className={styles.shuffleSpark} aria-hidden>
                  ✧
                </span>
                Melange cosmique en cours...
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>

        <section className={styles.aiSection}>
          <div className={styles.aiCard}>
            <div>
              <p className={styles.aiKicker}>Module IA a venir</p>
              <h3 className={styles.aiTitle}>
                Interpretation augmentee par IA
              </h3>
              <p className={styles.aiDescription}>
                Ce panneau accueillera prochainement un moteur d&apos;analyse
                narrative. Chaque carte et position nourriront une synthese
                personnalisee, basee sur votre intention et sur l&apos;historique
                de vos tirages.
              </p>
            </div>
            <div className={styles.aiRoadmap}>
              <div className={styles.aiStep}>
                <span className={styles.aiStepIndex}>1</span>
                <div>
                  <h4>Contextualisation</h4>
                  <p>Capture de la question, du tirage et du seed.</p>
                </div>
              </div>
              <div className={styles.aiStep}>
                <span className={styles.aiStepIndex}>2</span>
                <div>
                  <h4>Symbolique</h4>
                  <p>Cartographie des arches et correspondances marseillaises.</p>
                </div>
              </div>
              <div className={styles.aiStep}>
                <span className={styles.aiStepIndex}>3</span>
                <div>
                  <h4>Restitution</h4>
                  <p>Generer une interpretation sonore, textuelle ou visuelle.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
