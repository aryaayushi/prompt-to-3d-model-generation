const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");
require("dotenv").config();
const { OpenAI } = require("openai");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use("/models", express.static(path.join(__dirname, "models")));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/generate-model", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: "Prompt is required" });

  try {
      
      const userPrompt = `Write Blender-executable pure Python code.
        1. Only valid Blender 3.6 Python API code should be generated.
        2. Avoid using any undefined variables or objects.
        3. Ensure all objects and data blocks are properly created before being used.
        4. If modifying materials or assigning diffuse_color, always:
          - Check if the object has a material.
          - If not, create a new material and assign it before accessing diffuse_color.
          - When assigning diffuse_color, use exactly 4 floats (R, G, B, A). Never 3 values.
        5. Never assume active_material or active_object exists — always verify and assign them safely.
        6. Do not call bpy.ops.export_scene.glb (this operator does not exist).
        7. To export as .glb, always use:
          bpy.ops.export_scene.gltf(filepath="C:/Users/raazs/Desktop/project/backend/models/output.glb", export_format='GLB')
        8. Assume the script is being run in background mode with --background flag, so avoid relying on the viewport.
        9. Avoid using bpy.context.view_layer or bpy.context.scene unless necessary and safe.
        10. Final code must end with the correct GLB export command as specified above.
        11. Avoid use of print(), UI operations, or any user input-dependent code.
        12. Ensure the script works in headless mode without any GUI.
        13. When assigning any vector or color property, always match the expected dimensions:
            - Use 4D for RGBA colors like diffuse_color: (R, G, B, A)
            - Use 3D for locations or rotations when needed.
            - Never assign a vector with the wrong number of elements.
        14. No comments, No markdown formatting (most important).
        15. Keep in mind relative size of different components; make it as visually realistic as possible.
        16. Never use float or non-integer values as slice indices — always convert to int before slicing.
        17. Never assign materials or access diffuse_color on non-mesh objects like 'Camera' or 'Light'.
        Now, generate Blender executable code for the following model:
        ${prompt}
        `;


    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: userPrompt }],
      temperature: 0.7,
    });

    const scriptCode = completion.choices[0].message.content;

    const scriptPath = path.join(__dirname, "generated_script.py");
    fs.writeFileSync(scriptPath, scriptCode);

    const blenderPath = `"C:\\Program Files\\Blender Foundation\\Blender 3.6\\blender.exe"`; // Adjust if needed
    const blenderCmd = `${blenderPath} --background --python "${scriptPath}"`;

    exec(blenderCmd, (error, stdout, stderr) => {
      if (error) {
        console.error("Blender error:", stderr);
        return res.status(500).json({ error: "Blender failed to run script." });
      }

      const modelPath = path.join(__dirname, "models", "output.glb");
      if (!fs.existsSync(modelPath)) {
        return res.status(500).json({ error: "Model not generated." });
      }

      res.json({ url: "/models/output.glb" });
    });
  } catch (err) {
    console.error("OpenAI API error:", err.message);
    res.status(500).json({ error: "OpenAI API failed." });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
