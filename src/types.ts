export interface LetterObject {
  object_id: string;
  letter: string;
}

export interface SlotReference {
  pos: number;
  obj_id: string;
}

export interface TrialDefinition {
  trial_id: number;
  level_id: number;
  word: string;
  word_type: "CVC" | "CCVC";
  number_missing: number;
  target_list: SlotReference[];
  starting_list: SlotReference[];
  foil_list: string[];
  image: string;
}

export interface GameData {
  objects: LetterObject[];
  trials: TrialDefinition[];
}

export type Feedback = "idle" | "correct" | "wrong";

export interface Bubble {
  id: number;
  objectId: string;
  letter: string;
}
