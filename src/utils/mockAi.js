export const analyzeSentence = (sentence) => {
  const lower = sentence.toLowerCase();
  let result = null;

  // Mock Fallacy Detection
  if (lower.includes("stupid") || lower.includes("idiot") || lower.includes("you don't know") || lower.includes("you are") || lower.includes("ignorant")) {
    result = {
      type: 'fallacy',
      name: 'Ad Hominem',
      explanation: 'Attacking the person instead of the argument.',
      level: 'warning'
    };
  } else if (lower.includes("always") || lower.includes("never") || lower.includes("everyone") || lower.includes("nobody")) {
    result = {
      type: 'fallacy',
      name: 'Hasty Generalization',
      explanation: 'Making a claim based on a small or unrepresentative sample.',
      level: 'warning'
    };
  } else if (lower.includes("you're saying") || lower.includes("so you think") || lower.includes("you mean")) {
    result = {
      type: 'fallacy',
      name: 'Strawman',
      explanation: 'Misrepresenting the argument to make it easier to attack.',
      level: 'warning'
    };
  }
  
  // Mock Fact Checking (Triggers on numbers/stats)
  if (!result && (lower.includes("million") || lower.includes("billion") || lower.includes("percent") || /\d+/.test(sentence) || lower.includes("study") || lower.includes("research"))) {
    const r = Math.random();
    if (r > 0.6) {
      result = {
        type: 'fact',
        status: 'Likely True',
        explanation: 'This matches historical data and credible research.',
        source: 'Source: AI-estimated (prototype)',
        level: 'success'
      };
    } else if (r > 0.3) {
      result = {
        type: 'fact',
        status: 'Possibly False',
        explanation: 'Recent studies suggest otherwise, the actual figure may be significantly different.',
        source: 'Source: AI-estimated (prototype)',
        level: 'error'
      };
    } else {
      result = {
        type: 'fact',
        status: 'Uncertain',
        explanation: 'Not enough consensus on this particular claim to verify fully in real-time.',
        source: 'Source: AI-estimated (prototype)',
        level: 'warning'
      };
    }
  }

  if (result) {
    result.id = Math.random().toString(36).substr(2, 9);
    result.sentence = sentence;
  }

  return result;
};
