const path = require("path");
const webpack = require("webpack");

const ENTRY_POINT = "./src/index.tsx";
const DEST_DIR = "../jarvis/hosted/app"

module.exports = {
    mode: "development",
    entry: ENTRY_POINT,
    module: {
        rules: [
            {
                test: [/\.ts$/, /\.tsx$/],
                oneOf: [
                    {
                        use: "ts-loader"
                    }
                ]
            },
            {
                test: /\.css$/,
                use: [
                    'style-loader',
                    'css-loader'
                ]
            },
            {
                test: /\.(woff|woff2)$/,
                include: /primereact\/resources\/themes\/lara-light-indigo\/fonts/,
                type: "asset/inline", // Prevents Webpack from emitting these files
            },
            {
                test: /\.(woff|woff2|eot|ttf|otf)$/,
                exclude: [/InterVariable/, /InterVariable-Italic/], // Exclude unwanted fonts
                type: "asset/resource",
                generator: {
                    filename: "fonts/[name][ext]",
                },
            },
        ]
    },
    plugins: [
        new webpack.IgnorePlugin({
            resourceRegExp: /InterVariable\.(woff2?|ttf|otf|eot)$/,
            contextRegExp: /primereact\/resources\/themes\/lara-light-indigo\/fonts/,
        }),
    ],
    resolve: {
        extensions: [".ts", ".tsx", ".js", ".d.ts"],
        alias: {
            "react": "preact/compat",
            "react-dom/test-utils": "preact/test-utils",
            "react-dom": "preact/compat",
            // Must be below test-utils
        }
    },
    output: {
        filename: "spiderman.js",
        path: path.resolve(__dirname, DEST_DIR)
    }
}
