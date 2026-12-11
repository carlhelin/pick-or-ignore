import type { GameData, LetterObject, TrialDefinition } from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function invalid(message: string): never {
  throw new Error(`Invalid game data: ${message}`);
}

function parseObjects(value: unknown): LetterObject[] {
  if (!Array.isArray(value) || value.length === 0) invalid("objects must be a non-empty array.");

  const ids = new Set<string>();
  return value.map((item, index) => {
    if (!isRecord(item) || typeof item.object_id !== "string" || typeof item.letter !== "string"
      || !/^[a-z]$/.test(item.letter)) {
      invalid(`object ${index + 1} must define an ID and one English letter.`);
    }
    if (ids.has(item.object_id)) invalid(`duplicate object ID "${item.object_id}".`);
    ids.add(item.object_id);
    return { object_id: item.object_id, letter: item.letter };
  });
}

function parseReferences(
  value: unknown,
  field: string,
  word: string,
  objects: Map<string, LetterObject>,
) {
  if (!Array.isArray(value)) invalid(`${field} for "${word}" must be an array.`);
  const positions = new Set<number>();
  return value.map((item) => {
    if (!isRecord(item) || !Number.isInteger(item.pos) || typeof item.obj_id !== "string") {
      invalid(`${field} for "${word}" contains an invalid reference.`);
    }
    const position = item.pos as number;
    if (position < 0 || position >= word.length || positions.has(position)) {
      invalid(`${field} for "${word}" has an invalid or duplicate position.`);
    }
    const letterObject = objects.get(item.obj_id);
    if (!letterObject) invalid(`${field} for "${word}" references an unknown object.`);
    if (letterObject.letter !== word[position]) {
      invalid(`${field} for "${word}" places ${letterObject.letter} in position ${position}.`);
    }
    positions.add(position);
    return { pos: position, obj_id: item.obj_id };
  });
}

function parseTrials(value: unknown, objects: Map<string, LetterObject>): TrialDefinition[] {
  if (!Array.isArray(value) || value.length === 0) invalid("trials must be a non-empty array.");
  const trialIds = new Set<string>();

  return value.map((item, index) => {
    if (!isRecord(item) || typeof item.word !== "string" || !/^[a-z]{3,4}$/.test(item.word)) {
      invalid(`trial ${index + 1} needs a three- or four-letter English word.`);
    }
    if (!Number.isInteger(item.trial_id) || !Number.isInteger(item.level_id)
      || (item.word_type !== "CVC" && item.word_type !== "CCVC")
      || !Array.isArray(item.foil_list) || typeof item.image !== "string") {
      invalid(`trial "${item.word}" is missing required fields.`);
    }
    const expectedLength = item.word_type === "CVC" ? 3 : 4;
    if (item.word.length !== expectedLength) invalid(`trial "${item.word}" has the wrong word type.`);
    if ((item.word_type === "CVC" && !/^[bcdfghjklmnpqrstvwxyz][aeiou][bcdfghjklmnpqrstvwxyz]$/.test(item.word))
      || (item.word_type === "CCVC" && !/^[bcdfghjklmnpqrstvwxyz]{2}[aeiou][bcdfghjklmnpqrstvwxyz]$/.test(item.word))) {
      invalid(`trial "${item.word}" does not follow ${item.word_type} structure.`);
    }

    const trial = `${item.level_id}:${item.trial_id}`;
    if (trialIds.has(trial)) invalid(`duplicate trial ${trial}.`);
    trialIds.add(trial);
    const starting = parseReferences(item.starting_list, "starting_list", item.word, objects);
    const targets = parseReferences(item.target_list, "target_list", item.word, objects);
    if (item.number_missing !== targets.length || starting.length + targets.length !== item.word.length) {
      invalid(`trial "${item.word}" does not account for every letter.`);
    }
    const foils = item.foil_list;
    if (foils.some((id) => typeof id !== "string" || !objects.has(id))) {
      invalid(`trial "${item.word}" references an unknown foil.`);
    }

    return {
      trial_id: item.trial_id as number,
      level_id: item.level_id as number,
      word: item.word,
      word_type: item.word_type,
      number_missing: item.number_missing as number,
      target_list: targets,
      starting_list: starting,
      foil_list: foils as string[],
      image: item.image,
    };
  });
}

/** Level recaps rely on each level's trials being listed together (DEV-DATA-006). */
function assertLevelsAreGrouped(trials: TrialDefinition[]) {
  const finishedLevels = new Set<number>();
  trials.forEach((trial, index) => {
    const previous = trials[index - 1];
    if (previous && previous.level_id !== trial.level_id) finishedLevels.add(previous.level_id);
    if (finishedLevels.has(trial.level_id)) invalid(`level ${trial.level_id} trials must be listed together.`);
  });
}

export function parseGameData(value: unknown): GameData {
  if (!isRecord(value)) invalid("root value must be an object.");
  const objects = parseObjects(value.objects);
  const objectMap = new Map(objects.map((object) => [object.object_id, object]));
  const trials = parseTrials(value.trials, objectMap);
  assertLevelsAreGrouped(trials);
  return { objects, trials };
}

export function loadGameData(
  createRequest: () => XMLHttpRequest = () => new XMLHttpRequest(),
  protocol: string = window.location.protocol,
  language: string = new URLSearchParams(window.location.search).get("cr_lang") ?? "english",
): Promise<GameData> {
  if (protocol === "file:" && window.__PICK_OR_IGNORE_DATA__) {
    try {
      return Promise.resolve(parseGameData(window.__PICK_OR_IGNORE_DATA__));
    } catch (error) {
      return Promise.reject(error);
    }
  }

  if (language !== "english") {
    return Promise.reject(new Error(`Language "${language}" is not available.`));
  }

  return new Promise((resolve, reject) => {
    const request = createRequest();
    request.open("GET", `lang/${language}/english.json`, true);
    request.onload = () => {
      if (request.status !== 0 && request.status !== 200) {
        reject(new Error(`Could not load game data (HTTP ${request.status}).`));
        return;
      }
      try {
        resolve(parseGameData(JSON.parse(request.responseText) as unknown));
      } catch (error) {
        reject(error instanceof Error ? error : new Error("Game data is invalid."));
      }
    };
    request.onerror = () => reject(new Error("Could not load local game data."));
    request.send();
  });
}
