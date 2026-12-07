"""Re-execute both notebooks in a fresh kernel each, rooted at the project."""

import argparse
import os
import subprocess
import sys
from pathlib import Path

import nbformat
from nbclient import NotebookClient


ROOT = Path(__file__).resolve().parents[1]


def run_in_process(path):
    """Use a real IPython kernel with memory channels on socket-restricted hosts."""
    from ipykernel.inprocess.manager import InProcessKernelManager
    from nbformat.v4 import output_from_msg

    notebook = nbformat.read(path, as_version=4)
    manager = InProcessKernelManager()
    manager.start_kernel()
    client = manager.client()
    client.start_channels()
    try:
        for cell in notebook.cells:
            if cell.cell_type != "code":
                continue
            message_id = client.execute(cell.source)
            reply = client.get_shell_msg(timeout=160)
            if reply["parent_header"].get("msg_id") != message_id:
                raise RuntimeError("Unexpected kernel reply")
            cell.execution_count = reply["content"]["execution_count"]
            cell.outputs = []
            while True:
                message = client.get_iopub_msg(timeout=160)
                if message["parent_header"].get("msg_id") != message_id:
                    continue
                kind = message["msg_type"]
                if kind == "status" and message["content"]["execution_state"] == "idle":
                    break
                if kind in ("stream", "display_data", "execute_result", "error"):
                    cell.outputs.append(output_from_msg(message))
            if reply["content"]["status"] != "ok":
                problem = reply["content"]
                raise RuntimeError(f"{path.name}, cell {cell.id}: {problem.get('ename')} {problem.get('evalue')}")
        nbformat.validate(notebook)
        nbformat.write(notebook, path)
    finally:
        client.stop_channels()
        manager.shutdown_kernel()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--in-process", action="store_true", help="Use Jupyter memory channels instead of local sockets")
    parser.add_argument("--single-in-process", type=Path, help=argparse.SUPPRESS)
    args = parser.parse_args()
    if args.single_in_process:
        run_in_process(args.single_in_process)
        return
    # Allow jupyter_client to launch the kernel from the environment used here.
    os.environ["PATH"] = str(Path(sys.executable).parent) + os.pathsep + os.environ.get("PATH", "")
    for path in sorted((ROOT / "notebooks").glob("*.ipynb")):
        if args.in_process:
            subprocess.run([sys.executable, __file__, "--single-in-process", str(path)], cwd=ROOT, check=True)
        else:
            notebook = nbformat.read(path, as_version=4)
            client = NotebookClient(notebook, timeout=160, kernel_name="python3",
                                    resources={"metadata": {"path": str(ROOT)}}, record_timing=False)
            client.execute()
            nbformat.validate(notebook)
            nbformat.write(notebook, path)
        print(f"Executed {path.name}")


if __name__ == "__main__":
    main()
