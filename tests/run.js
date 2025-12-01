import { RCA } from "../src/core/Agent.js";
import dotenv from "dotenv";
import chalk from "chalk";
dotenv.config();
async function run() {
    console.log(chalk.blue("Loading RCA (Transformers.js)... this may take a moment to load models."));
    const agent = new RCA();
    // Test Case 1: Standard Query
    const question1 = process.argv[2] || "Why is the sky blue?";
    console.log(chalk.bold(`\n--- Test Case 1: ${question1} ---`));
    const answer1 = await agent.think(question1);
    console.log(chalk.green("\nFinal Answer:\n"), answer1);
    // Note: More complex tests could be automated here, but for now we take CLI args
    // to allow user interaction.
}
run();
