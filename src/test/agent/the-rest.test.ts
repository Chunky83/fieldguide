import { testPagesWithAgent } from "@/test/agentPages";

// Whatever the other files leave out, so a new category is always covered.
const COVERED = ["ui", "ux-flow", "shaders"];

testPagesWithAgent((category) => !COVERED.includes(category));
