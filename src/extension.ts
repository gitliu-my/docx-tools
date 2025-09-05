import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import * as yauzl from 'yauzl';
import * as yazl from 'yazl';

export function activate(context: vscode.ExtensionContext) {
    console.log('DOCX Tools插件已激活');

    // 注册解压DOCX命令
    const extractCommand = vscode.commands.registerCommand('docx-tools.extractDocx', async (uri: vscode.Uri) => {
        if (!uri) {
            vscode.window.showErrorMessage('请选择一个DOCX文件');
            return;
        }

        const docxPath = uri.fsPath;
        if (!docxPath.endsWith('.docx')) {
            vscode.window.showErrorMessage('请选择一个DOCX文件');
            return;
        }

        try {
            const extractPath = await extractDocx(docxPath);
            const extractFolderName = path.basename(extractPath);
            vscode.window.showInformationMessage(`DOCX文件解压成功！创建文件夹: ${extractFolderName}`);
        } catch (error) {
            vscode.window.showErrorMessage(`解压失败: ${error}`);
        }
    });

    // 注册打开DOCX命令
    const openCommand = vscode.commands.registerCommand('docx-tools.openDocx', async (uri: vscode.Uri) => {
        if (!uri) {
            vscode.window.showErrorMessage('请选择一个DOCX文件');
            return;
        }

        const docxPath = uri.fsPath;
        if (!docxPath.endsWith('.docx')) {
            vscode.window.showErrorMessage('请选择一个DOCX文件');
            return;
        }

        try {
            await openDocxWithDefaultApp(docxPath);
            vscode.window.showInformationMessage('正在使用默认应用程序打开DOCX文件...');
        } catch (error) {
            vscode.window.showErrorMessage(`打开失败: ${error}`);
        }
    });

    // 注册压缩成DOCX命令
    const compressCommand = vscode.commands.registerCommand('docx-tools.compressDocx', async (uri: vscode.Uri) => {
        if (!uri) {
            vscode.window.showErrorMessage('请选择一个解压后的文件夹');
            return;
        }

        const folderPath = uri.fsPath;
        if (!folderPath.endsWith('.docx-extracted')) {
            vscode.window.showErrorMessage('请选择一个解压后的文件夹（以.docx-extracted结尾）');
            return;
        }

        try {
            const docxPath = await compressToDocx(folderPath);
            const docxFileName = path.basename(docxPath);
            vscode.window.showInformationMessage(`DOCX文件压缩成功！创建文件: ${docxFileName}`);
        } catch (error) {
            vscode.window.showErrorMessage(`压缩失败: ${error}`);
        }
    });

    context.subscriptions.push(extractCommand, openCommand, compressCommand);
}

export function deactivate() {}

/**
 * 使用系统默认应用程序打开DOCX文件
 */
async function openDocxWithDefaultApp(docxPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
        const { spawn } = require('child_process');
        
        let command: string;
        let args: string[];
        
        if (process.platform === 'darwin') {
            // macOS
            command = 'open';
            args = [docxPath];
        } else if (process.platform === 'win32') {
            // Windows
            command = 'cmd';
            args = ['/c', 'start', '""', docxPath];
        } else {
            // Linux
            command = 'xdg-open';
            args = [docxPath];
        }
        
        const child = spawn(command, args, { detached: true, stdio: 'ignore' });
        
        child.on('error', (error: any) => {
            reject(error);
        });
        
        child.on('close', (code: number) => {
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(`打开文件失败，退出码: ${code}`));
            }
        });
        
        // 立即分离子进程，让它在后台运行
        child.unref();
    });
}

/**
 * 获取不重复的文件/文件夹名称
 * 如果文件已存在，会在名称后添加 (1), (2), (3) 等
 */
function getUniquePath(basePath: string): string {
    if (!fs.existsSync(basePath)) {
        return basePath;
    }

    const dir = path.dirname(basePath);
    const ext = path.extname(basePath);
    const nameWithoutExt = path.basename(basePath, ext);
    
    let counter = 1;
    let newPath: string;
    
    do {
        newPath = path.join(dir, `${nameWithoutExt} (${counter})${ext}`);
        counter++;
    } while (fs.existsSync(newPath));
    
    return newPath;
}

/**
 * 解压DOCX文件
 */
async function extractDocx(docxPath: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const dir = path.dirname(docxPath);
        const baseName = path.basename(docxPath, '.docx');
        const baseExtractPath = path.join(dir, `${baseName}.docx-extracted`);
        
        // 获取不重复的解压目录名称
        const extractPath = getUniquePath(baseExtractPath);

        // 创建解压目录
        fs.mkdirSync(extractPath, { recursive: true });

        yauzl.open(docxPath, { lazyEntries: true }, (err: any, zipfile: any) => {
            if (err) {
                reject(err);
                return;
            }

            if (!zipfile) {
                reject(new Error('无法打开ZIP文件'));
                return;
            }

            zipfile.readEntry();
            zipfile.on('entry', (entry: any) => {
                if (/\/$/.test(entry.fileName)) {
                    // 目录条目
                    const dirPath = path.join(extractPath, entry.fileName);
                    if (!fs.existsSync(dirPath)) {
                        fs.mkdirSync(dirPath, { recursive: true });
                    }
                    zipfile.readEntry();
                } else {
                    // 文件条目
                    zipfile.openReadStream(entry, (err: any, readStream: any) => {
                        if (err) {
                            reject(err);
                            return;
                        }

                        if (!readStream) {
                            reject(new Error('无法创建读取流'));
                            return;
                        }

                        const filePath = path.join(extractPath, entry.fileName);
                        const dirPath = path.dirname(filePath);
                        
                        // 确保目录存在
                        if (!fs.existsSync(dirPath)) {
                            fs.mkdirSync(dirPath, { recursive: true });
                        }

                        const writeStream = fs.createWriteStream(filePath);
                        readStream.pipe(writeStream);
                        
                        writeStream.on('close', () => {
                            zipfile.readEntry();
                        });
                        
                        writeStream.on('error', (err) => {
                            reject(err);
                        });
                    });
                }
            });

            zipfile.on('end', () => {
                resolve(extractPath);
            });

            zipfile.on('error', (err: any) => {
                reject(err);
            });
        });
    });
}

/**
 * 压缩文件夹为DOCX文件
 */
async function compressToDocx(folderPath: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const dir = path.dirname(folderPath);
        const baseName = path.basename(folderPath, '.docx-extracted');
        const baseDocxPath = path.join(dir, `${baseName}.docx`);
        
        // 获取不重复的DOCX文件名称
        const docxPath = getUniquePath(baseDocxPath);

        const zipfile = new yazl.ZipFile();
        const outputStream = fs.createWriteStream(docxPath);
        
        zipfile.outputStream.pipe(outputStream);

        // 递归添加文件夹中的所有文件
        function addFilesToZip(dirPath: string, relativePath: string = '') {
            const items = fs.readdirSync(dirPath);
            
            for (const item of items) {
                const itemPath = path.join(dirPath, item);
                const itemRelativePath = relativePath ? path.join(relativePath, item) : item;
                const stat = fs.statSync(itemPath);
                
                if (stat.isDirectory()) {
                    addFilesToZip(itemPath, itemRelativePath);
                } else {
                    zipfile.addFile(itemPath, itemRelativePath);
                }
            }
        }

        addFilesToZip(folderPath);
        
        zipfile.end();
        
        outputStream.on('close', () => {
            resolve(docxPath);
        });
        
        outputStream.on('error', (err) => {
            reject(err);
        });
    });
}
