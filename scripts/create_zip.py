import os
import zipfile

EXCLUDE_DIRS = {
    'node_modules',
    '.git',
    'dist',
    '.cache',
    'dist-server',
    '__pycache__'
}

EXCLUDE_FILES = {
    'municipal-smarttrack.zip',
    '.DS_Store'
}

def create_project_zip(source_dir, output_zip):
    os.makedirs(os.path.dirname(output_zip), exist_ok=True)
    
    with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(source_dir):
            # Prune excluded directories
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS and not d.startswith('.')]
            
            for file in files:
                if file in EXCLUDE_FILES or file.endswith('.zip') or file.endswith('.pyc'):
                    continue
                file_path = os.path.join(root, file)
                # Compute relative path inside the zip file
                rel_path = os.path.relpath(file_path, source_dir)
                archive_name = os.path.join('municipal-smarttrack', rel_path)
                zipf.write(file_path, archive_name)
                print(f"Added: {archive_name}")

if __name__ == '__main__':
    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
    output_path = os.path.join(root_dir, 'public', 'municipal-smarttrack.zip')
    print(f"Packaging {root_dir} -> {output_path}")
    create_project_zip(root_dir, output_path)
    print("ZIP package generated successfully!")
