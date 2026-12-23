# Upload to GitHub

Create three EMPTY repositories on github.com (no README), named like the three folders. Then, inside each folder:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/FOLDER_NAME.git
git push -u origin main
```
