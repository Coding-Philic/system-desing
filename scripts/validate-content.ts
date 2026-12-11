import { ALL_LESSONS, MODULES } from '../src/content/registry';
import { loadLessonContent } from '../src/content/loader';

async function main() {
  const errors: string[] = [];

  if (MODULES.length !== 9) {
    errors.push(`Expected 9 modules, found ${MODULES.length}`);
  }
  if (ALL_LESSONS.length !== 40) {
    errors.push(`Expected 40 lessons, found ${ALL_LESSONS.length}`);
  }

  const seenSlugs = new Set<string>();
  for (const lesson of ALL_LESSONS) {
    if (seenSlugs.has(lesson.slug)) {
      errors.push(`Duplicate slug: ${lesson.slug}`);
    }
    seenSlugs.add(lesson.slug);

    const content = await loadLessonContent(lesson.slug);
    if (content.steps.length !== lesson.totalSteps) {
      errors.push(
        `[${lesson.slug}] Step count mismatch: registry=${lesson.totalSteps}, content=${content.steps.length}`,
      );
    }

    content.steps.forEach((stepSpec, idx) => {
      const expectedStep = idx + 1;
      if (stepSpec.step !== expectedStep) {
        errors.push(
          `[${lesson.slug}] Expected step ${expectedStep}, got ${stepSpec.step}`,
        );
      }
      if (!stepSpec.title.trim()) {
        errors.push(`[${lesson.slug}] Step ${expectedStep} has empty title`);
      }
      if (stepSpec.paragraphs.length === 0) {
        errors.push(`[${lesson.slug}] Step ${expectedStep} has no paragraphs`);
      }

      const nodeIds = new Set<string>();
      for (const n of stepSpec.nodes) {
        if (nodeIds.has(n.id)) {
          errors.push(`[${lesson.slug}] Step ${expectedStep} duplicate node id '${n.id}'`);
        }
        nodeIds.add(n.id);
        if (n.x < 0 || n.x > 1000 || n.y < 0 || n.y > 560) {
          errors.push(
            `[${lesson.slug}] Step ${expectedStep} node '${n.id}' out of bounds (${n.x}, ${n.y})`,
          );
        }
      }

      for (const e of stepSpec.edges) {
        if (!nodeIds.has(e.from)) {
          errors.push(
            `[${lesson.slug}] Step ${expectedStep} edge '${e.id}' missing from='${e.from}'`,
          );
        }
        if (!nodeIds.has(e.to)) {
          errors.push(
            `[${lesson.slug}] Step ${expectedStep} edge '${e.id}' missing to='${e.to}'`,
          );
        }
      }
    });
  }

  if (errors.length > 0) {
    throw new Error('Content validation failed:\n' + errors.join('\n'));
  }

  const totalSteps = ALL_LESSONS.reduce((acc, l) => acc + l.totalSteps, 0);
  console.log(
    `Validated ${MODULES.length} modules, ${ALL_LESSONS.length} lessons, and ${totalSteps} animated steps cleanly.`,
  );
}

main().catch((err) => {
  console.error(err);
  throw err;
});
