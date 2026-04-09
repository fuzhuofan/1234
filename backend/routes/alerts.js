const express = require('express');
const router = express.Router();
const memoryStorage = require('../config/memoryStorage');
const { auth } = require('../middleware/auth');

// @route   GET /api/alerts/all
// @desc    Get all alerts
// @access  Private
router.get('/all', auth, async (req, res) => {
  try {
    const alerts = memoryStorage.getAllAlerts();
    res.json(alerts);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/alerts/resolve/:id
// @desc    Resolve an alert
// @access  Private
router.post('/resolve/:id', auth, async (req, res) => {
  const { id } = req.params;
  
  try {
    const alert = memoryStorage.updateAlert(id, { status: 'Resolved' });
    
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    
    res.json(alert);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/alerts/check
// @desc    Check for new risk alerts
// @access  Private
router.post('/check', auth, async (req, res) => {
  const { config } = req.body;
  
  try {
    try {
      // Helper: Call OpenClaw AI API
      const callOpenClawAI = async (prompt, systemPrompt) => {
        if (!config.apiKey) {
          throw new Error("API Key is missing. Please configure it in Settings.");
        }

        const response = await fetch(`${config.baseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${config.apiKey}`
          },
          body: JSON.stringify({
            model: config.model,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: prompt }
            ],
            stream: false,
            temperature: 0.3
          })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(`API Error: ${response.status} ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();
        return data.choices?.[0]?.message?.content || "";
      };

      // Helper: Clean and parse JSON
      const cleanAndParseJSON = (text) => {
        let clean = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const firstOpen = clean.indexOf('{');
        const lastClose = clean.lastIndexOf('}');
        
        if (firstOpen !== -1 && lastClose !== -1 && lastClose > firstOpen) {
          clean = clean.substring(firstOpen, lastClose + 1);
        }
        
        try {
          return JSON.parse(clean);
        } catch (e) {
          console.error("JSON Parse Error. Raw text:", text);
          throw new Error("Failed to parse JSON from AI response.");
        }
      };

      const systemPrompt = `Identify a SUBJECT whose risk profile has CHANGED significantly.
Output STRICT JSON ONLY:
{
   "subjectName": "Name",
   "triggerEvent": "Event description",
   "riskLevel": "High",
   "trendChange": "Up",
   "suggestion": "Freeze assets immediately"
}`;
    
      const jsonString = await callOpenClawAI("Detect profile changes.", systemPrompt);
      const data = cleanAndParseJSON(jsonString);
      
      const alert = {
        id: `ALT-${Date.now().toString().slice(-8)}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        subjectName: data.subjectName,
        triggerEvent: data.triggerEvent,
        riskLevel: data.riskLevel,
        trendChange: data.trendChange,
        status: 'Pending',
        suggestion: data.suggestion
      };
      
      memoryStorage.createAlert(alert);
      res.json(alert);
    } catch (apiError) {
      console.warn("API call failed, using mock alert", apiError.message);
      
      // Generate mock alert
      const mockAlert = {
        id: `ALT-${Date.now().toString().slice(-8)}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        subjectName: "模拟风险主体",
        triggerEvent: "检测到风险等级显著变化",
        riskLevel: Math.random() > 0.6 ? "High" : Math.random() > 0.5 ? "Medium" : "Low",
        trendChange: Math.random() > 0.6 ? "Up" : Math.random() > 0.5 ? "Down" : "Flat",
        status: 'Pending',
        suggestion: "建议加强监控，及时采取风险缓解措施"
      };
      
      memoryStorage.createAlert(mockAlert);
      res.json(mockAlert);
    }
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/alerts/:id
// @desc    Delete an alert
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  const { id } = req.params;
  
  try {
    const success = memoryStorage.deleteAlert(id);
    
    if (!success) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    
    res.json({ message: 'Alert deleted successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;