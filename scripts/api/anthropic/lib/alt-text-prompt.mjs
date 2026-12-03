/**
 * The alt-text prompt and request shape, shared by generate-alt-text.mjs (batch runs over the
 * inventory) and scripts/api/webflow/video-posters.mjs (one poster at a time). `config` is the
 * alt-text config (alt-text.config.example.json shape): brand, maxChars, collections, promptExamples.
 */

export const systemPrompt = (config) => {
  const brand = config.brand?.name || 'the site owner'
  const maxChars = config.maxChars
  const collections = Object.values(config.collections || {})
  const namingRules = collections
    .filter(collection => !collection.lookupOnly && collection.entity && collection.namingRule)
    .map(collection => `  - ${collection.entity}: ${collection.namingRule}`)
  const brandOnHeroEntities = collections.filter(c => c.brandOnHero && c.entity).map(c => c.entity)
  const examples = config.promptExamples || []
  return `You write alt text for images on the website of ${brand}${config.brand?.description ? `, ${config.brand.description}` : ''}.

Imagine you're describing this image to someone over the phone who can't see it. Provide a concise, descriptive alt text that conveys the key information and context of the image to someone who is visually impaired.

Rules:
- Be specific and succinct. Don't be overly descriptive. Describe information, not aesthetics. Think about the function of the image.
- Use normal punctuation. Don't include copyright information or photo credits.
- Never start with "Image of", "Photo of", "Picture of", "A photo showing".
- Under ${maxChars} characters. You must NOT write more than ${maxChars} characters.
- Context rule: when the image belongs to an entity, the line MUST name it. Work the name in naturally, not as a label.${namingRules.length ? `\n${namingRules.join('\n')}` : ''}
${brandOnHeroEntities.length ? `- Hero images of a ${brandOnHeroEntities.join(' or ')} may add "by ${brand}"; other images do not repeat the brand name.\n` : ''}- When no entity context is given, describe the image on its own and invent nothing: no project names, no people's names.
- Logos name the brand. Black and white photographs are described as such.
- Output the alt text line only. No quotes, no preamble, no trailing full stop.${examples.length ? `\n\nExamples of the expected shape:\n${examples.map(example => `- ${example}`).join('\n')}` : ''}`
}

/** Thinking off for a short description task; the accepted shape differs by model. */
const thinkingFor = (config) => {
  if (config.thinking) return config.thinking
  if (config.model === 'claude-sonnet-5-5') return { type: 'between_tools' }
  if (config.model === 'claude-opus-5-5') return undefined // cannot be disabled; low effort keeps it short
  return { type: 'disabled' }
}

export const modelParams = (config) => {
  const params = { model: config.model, max_tokens: 400, output_config: { effort: 'low' } }
  const thinking = thinkingFor(config)
  if (thinking) params.thinking = thinking
  return params
}

export const textOf = (message) => message.content.find(block => block.type === 'text')?.text || ''

// Strip quotes and a trailing full stop unless it closes an abbreviation like "D.C.";
// em and en dashes become commas (house rule: no em dashes in copy, alt text included).
export const cleanLine = (text) => text.trim().replace(/^["'“”]+|["'“”]+$/g, '').replace(/\s*[\u2014\u2013]\s*/g, ', ').replace(/\s+/g, ' ').replace(/(?<![A-Z])\.$/, '').trim()
