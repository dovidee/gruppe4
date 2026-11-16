"use client";

import { useState } from "react";
import type { IconType } from "react-icons";
import {
  LuActivity,
  LuBrain,
  LuCoins,
  LuDatabase,
  LuExternalLink,
  LuFlaskConical,
  LuGrid3X3,
  LuHistory,
  LuLayoutDashboard,
  LuMapPin,
  LuPencilRuler,
  LuRefreshCw,
  LuScanFace,
  LuServer,
  LuShieldCheck,
  LuSmartphone,
} from "react-icons/lu";
import type { PresentationContent, SystemNode } from "@/presentation/content";
import styles from "./deck.module.css";

const ICONS: Record<string, IconType> = {
  activity: LuActivity,
  phone: LuSmartphone,
  pin: LuMapPin,
  database: LuDatabase,
  grid: LuGrid3X3,
  coins: LuCoins,
  scan: LuScanFace,
  history: LuHistory,
  brain: LuBrain,
  flask: LuFlaskConical,
  shield: LuShieldCheck,
  dashboard: LuLayoutDashboard,
  ruler: LuPencilRuler,
  server: LuServer,
};

type Props = {
  content: PresentationContent["system"];
  stepNames: PresentationContent["steps"];
};

// The system as four columns of boxes, read left to right. Pressing a box
// shows what it does, which game demonstrates it, and its source code.
export function System({ content, stepNames }: Props) {
  const nodes: SystemNode[] = content.groups.flatMap((group) => group.nodes);
  const [openId, setOpenId] = useState(nodes[0].id);
  const open = nodes.find((node) => node.id === openId) ?? nodes[0];
  const { game, href } = open;
  const OpenIcon = ICONS[open.icon];

  return (
    <section className={styles.step}>
      <p className={styles.label}>{content.label}</p>
      <h1 className={styles.title}>{content.title}</h1>

      <div className={styles.flow}>
        {content.groups.map((group) => (
          <div key={group.name} className={styles.flowGroup}>
            <p className={styles.flowHead}>
              {group.name} <span>{group.note}</span>
            </p>
            {group.nodes.map((node) => {
              const Icon = ICONS[node.icon];
              return (
                <button
                  key={node.id}
                  type="button"
                  className={styles.node}
                  aria-pressed={openId === node.id}
                  onClick={() => setOpenId(node.id)}
                >
                  <Icon aria-hidden="true" />
                  <span>
                    <b>{node.name}</b>
                    <small>{node.sub}</small>
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className={`${styles.panel} ${styles.nodeDetail}`} aria-live="polite">
        <OpenIcon aria-hidden="true" />
        <div className={styles.stack} style={{ gap: 6 }}>
          <p className={styles.strong}>{open.name}</p>
          <p className={styles.text}>{open.detail}</p>
          <p className={styles.links}>
            {game && (
              <span className={styles.accent}>
                {content.seeIn}: {stepNames[game]}
              </span>
            )}
            {href && (
              <a href={href} target="_blank" rel="noreferrer">
                {content.github} <LuExternalLink aria-hidden="true" />
              </a>
            )}
          </p>
        </div>
      </div>

      <div className={styles.loop}>
        <p className={styles.flowHead}>
          <LuRefreshCw aria-hidden="true" /> {content.loopLabel}
        </p>
        <ol>
          {content.loop.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
