# SkillMatch AI

AI-powered career guidance app that predicts a suitable career path from 20 technical skills.

**Live Demo:** ADD_YOUR_DEPLOYMENT_LINK

## Features
- Select from 20 technical skills
- Predicts 1 of 8 career paths with a confidence score
- Probability for every career
- Skill gap suggestions (general guidance, not model output)

## Tech Stack
- **Model:** PyTorch MLP, scikit-learn
- **API:** FastAPI, Cloudflare Quick Tunnel
- **Automation:** n8n MCP Server and Client with Gemini
- **Frontend:** Google AI Studio

## Architecture
Web App → n8n MCP Server → FastAPI → PyTorch Model

## Project Files
| File | Description |
|---|---|
| `SkillMatch_AI.ipynb` | Model training and API |
| `skillmatch_dataset.csv` | Synthetic dataset (500 records) |
| `SkillMatch_AI_MCP_Server.json` | n8n MCP server workflow |
| `SkillMatch_AI_MCP_Client.json` | n8n MCP client workflow |

## How to Run
1. Run the notebook in Google Colab and upload the CSV.
2. Import both workflows into n8n.
3. Put the new `/predict` URL in the server workflow and publish it.
4. Add your Gemini credential and MCP endpoint in the client workflow.
5. Enter the MCP server URL in the web app settings.

## Note
The model is trained on synthetic data and is for educational use only. Live predictions work only while the Colab session is running.
