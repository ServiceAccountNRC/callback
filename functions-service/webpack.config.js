const nodeExternals = require("webpack-node-externals");
const path = require("path");
const fs = require("fs");

const filePaths = {};
(() => {
    const distPath = path.resolve(__dirname, "dist");
    if(fs.existsSync(distPath)){
        fs.rmdirSync(distPath, {recursive: true});
    }
    const functionsSourceDirectory = path.resolve(__dirname, "src/functions");
    const loadFunctions = (directory, baseRoute) => {
        fs.readdirSync(directory).forEach(fileNameOrSubDirectory => {
            const itemPath = path.join(directory, fileNameOrSubDirectory);
            if(fs.statSync(itemPath).isDirectory()){
                loadFunctions(itemPath, baseRoute + fileNameOrSubDirectory + "/");
            }else{
                const fileExtensionPeriodIndex = fileNameOrSubDirectory.lastIndexOf(".");
                const ext = fileExtensionPeriodIndex === -1 ? "" : fileNameOrSubDirectory.substr(fileExtensionPeriodIndex).toLowerCase();
                if(ext === ".ts" || ext === ".tsx" || ext === ".js"){
                    const functionName = fileExtensionPeriodIndex === -1 ? fileNameOrSubDirectory : fileNameOrSubDirectory.substr(0, fileExtensionPeriodIndex);
                    filePaths[baseRoute + functionName] = itemPath;
                }
            }
        });
    };
    loadFunctions(functionsSourceDirectory, "");
})();

module.exports = {
    mode: "production",
    target: "node",
    externals: [nodeExternals()],
    entry: filePaths,
    module: {
        rules: [{ test: /\.tsx?$/, use: "ts-loader" }],
    },
    resolve: {
        extensions: [".tsx", ".ts"],
    },
    output: {
        libraryTarget: "commonjs2",
        path: path.resolve(__dirname, "dist/functions"),
        publicPath: "",
    },
};
