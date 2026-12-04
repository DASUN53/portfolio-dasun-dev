"use client";

import { motion, useReducedMotion } from "motion/react";
import { Card, Chip, SectionHeading } from "@/components/ui";
import { TechIcon } from "@/components/ui/TechIcon";

export interface SkillItem {
  id: string;
  name: string;
  isLearning: boolean;
  iconKey?: string | null;
}

export interface SkillCategoryItem {
  id: string;
  name: string;
  skills: SkillItem[];
}

export interface SkillsSectionProps {
  categories: SkillCategoryItem[];
}

export function SkillsSection({ categories }: SkillsSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="skills"
      className="relative mx-auto max-w-5xl px-6 py-20 sm:py-24 scroll-mt-24"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <SectionHeading tag="stack" title="Skills" />
      </motion.div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category, idx) => (
          <motion.div
            key={category.id}
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.45,
              delay: prefersReduced ? 0 : idx * 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Card interactive className="h-full p-5">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-2">
                {category.name}
              </h3>
              <div className="mt-3.5 flex flex-wrap gap-2">
                {category.skills.map((skill) => (
                  <Chip key={skill.id} className="font-sans text-xs text-text">
                    <TechIcon name={skill.name} iconKey={skill.iconKey} />
                    <span>{skill.name}</span>
                    {skill.isLearning ? (
                      <span className="text-text-2">(learning)</span>
                    ) : null}
                  </Chip>
                ))}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
