import { test } from "node:test";
import assert from "node:assert/strict";
import {
  deleteOwnPost,
  restoreState,
  type State,
  type Post,
} from "../lib/model";

function fixture(): State {
  const post = (id: string, authorId: string): Post => ({
    id,
    authorId,
    body: id,
    time: "今",
    likes: 0,
    comments: [],
  });
  return {
    posts: [post("own", "me"), post("other", "tanaka")],
    liked: ["own", "other"],
    saved: ["own", "other"],
    reposted: ["own", "other"],
    following: ["tanaka"],
    comments: {
      own: [{ id: "c1", authorId: "me", body: "comment" }],
      other: [],
    },
  };
}

test("自分の投稿と関連する保存・共感・リポスト・コメントを削除し、再読込後も復元しない", () => {
  const original = fixture();
  const result = deleteOwnPost(original, "own");
  assert.deepEqual(
    result.posts.map((p) => p.id),
    ["other"],
  );
  assert.deepEqual(result.saved, ["other"]);
  assert.deepEqual(result.liked, ["other"]);
  assert.deepEqual(result.reposted, ["other"]);
  assert.deepEqual(result.comments, { other: [] });
  assert.deepEqual(result.following, ["tanaka"]);
  assert.deepEqual(restoreState(JSON.stringify(result)), result);
  assert.equal(original.posts.length, 2);
});

test("他人の投稿と存在しない投稿の削除は状態を変更しない", () => {
  const state = fixture();
  assert.equal(deleteOwnPost(state, "other"), state);
  assert.equal(deleteOwnPost(state, "missing"), state);
});
