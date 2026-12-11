/**
 * displayBanner() : bannière affichée au démarrage (bonus séance 9).
 */
import { config } from "../config.js";

const LOGO = [
    " _____ __  __ ____  ",
    "|_   _|  \\/  |  _ \\ ",
    "  | | | |\\/| | |_) |",
    "  | | | |  | |  __/ ",
    "  |_| |_|  |_|_|    "
];

export function displayBanner(subtitle = "Backend Node.js / Express") {

    const lines = [
        `${config.appName} v${config.version} - ${subtitle}`,
        `Node.js ${process.version} | environnement : ${config.env}`
    ];

    const width =
        Math.max(...lines.map(line => line.length)) + 4;

    const border = "=".repeat(width);

    console.log();
    LOGO.forEach(line => console.log(`  ${line}`));
    console.log(border);
    lines.forEach(line => console.log(`  ${line}`));
    console.log(border);
    console.log();
}
