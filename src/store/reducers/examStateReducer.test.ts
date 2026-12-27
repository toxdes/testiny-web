import { commitAnswer, initAnswers, setActive, updateAnswer } from "../actions";
import initialState from "../initialState";
import { AnswerStatus } from "../types";
import examStateReducer from "./examStateReducer";

function startExam() {
  return examStateReducer(
    initialState.examState,
    initAnswers([
      { index: 0, status: AnswerStatus.NOT_ANSWERED },
      { index: 1, status: AnswerStatus.NOT_VISITED },
    ])
  );
}

describe("exam question navigation", () => {
  test("marks a first visit without changing the previous state", () => {
    const before = startExam();
    const after = examStateReducer(before, setActive("question", 1));

    expect(before.answers[1].status).toBe(AnswerStatus.NOT_VISITED);
    expect(after.activeQuestionIndex).toBe(1);
    expect(after.activeAnswer).toEqual({
      index: 1,
      status: AnswerStatus.NOT_ANSWERED,
    });
    expect(after.answers[1]).toEqual(after.activeAnswer);
  });

  test("discards an uncommitted response when leaving a question", () => {
    const state = startExam();
    const draft = { ...state.activeAnswer, answer: 3 };
    const edited = examStateReducer(state, updateAnswer(draft));
    expect(edited.activeAnswer).toEqual(draft);
    expect(edited.answers[0].answer).toBeUndefined();

    const next = examStateReducer(edited, setActive("question", 1));
    const back = examStateReducer(next, setActive("question", 0));
    expect(back.activeAnswer).toEqual({
      index: 0,
      status: AnswerStatus.NOT_ANSWERED,
    });
  });

  test("restores a committed answer and its review flag on return", () => {
    const answer = {
      index: 0,
      status: AnswerStatus.MARKED_FOR_REVIEW_AND_ANSWERED,
      answer: 2,
    };
    const saved = examStateReducer(startExam(), commitAnswer(answer));
    const next = examStateReducer(saved, setActive("question", 1));
    const back = examStateReducer(next, setActive("question", 0));

    expect(back.activeQuestionIndex).toBe(0);
    expect(back.activeAnswer.answer).toBe(2);
    expect(back.activeAnswer.status).toBe(
      AnswerStatus.MARKED_FOR_REVIEW_AND_ANSWERED
    );
  });
});
