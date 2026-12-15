import * as esbuild from "esbuild";
import { readFile, writeFile } from "node:fs/promises";

const isDevelopment = process.argv.includes("--dev");

const options = {
    entryPoints: ["./src/index.js"],
    loader: {
        ".js": "jsx",
        ".jpg": "file",
        ".jpeg": "file",
        ".png": "file",
    },
    publicPath: isDevelopment ? "/dist" : "/",
    outdir: "dist",
    jsx: "automatic",
    bundle: true,
    minify: !isDevelopment,
    define: {
        "process.env.API_URL": JSON.stringify(
            process.env.API_URL || "http://localhost:3000"
        ),
    },
};

if (isDevelopment) {
    const context = await esbuild.context(options);

    await context.watch();

    await context.serve({
        servedir: ".",
        port: 3001,
        fallback: "index.html",
    });

    console.log("Frontend running at http://localhost:3001");
} else {
    await esbuild.build(options);

    const html = await readFile("index.html", "utf8");

    await writeFile(
        "dist/index.html",
        html.replaceAll("/dist/", "/")
    );

    console.log("Production build completed successfully");
}