import axios from "axios"
import Chat from "../models/Chat.js"
import User from "../models/User.js"
import imagekit from "../configs/imageKit.js"
import openai from '../configs/openai.js'

// Text-based AI Chat Message Controller
export const textMessageController = async (req, res) => {
    try{
        const userId = req.user._id

        // Check credits
        if(req.user.credits < 1){
            return res.json({success: false, message: "You don't have enough credits to use this feature"})
        }
        const {chatId, prompt} = req.body

        const chat = await Chat.findOne({userId, _id: chatId})
        chat.messages.push({role: "user", content: prompt, timestamp: Date.now(), isImage: false})

        const { choices } = await openai.chat.completions.create({
        model: "gemini-2.0-flash",
        messages: [
            { role: "system", content: "You are a helpful assistant." },
            {
                role: "user",
                content: prompt,
            },
        ],
    });

    const reply = {...choices[0].message, timestamp: Date.now(), isImage: false}
    
    chat.messages.push(reply)
    await chat.save()
    await User.updateOne({_id: userId}, {$inc: {credits: -1}})
    
    res.json({success: true, reply})

    } catch (error) {
        console.error('Error in textMessageController:', error);
        
        // Handle rate limiting (429) errors
        if (error.status === 429 || error.response?.status === 429) {
            return res.status(429).json({
                success: false, 
                message: "Rate limit exceeded. Please wait a moment before trying again."
            });
        }
        
        // Handle API errors with better messages
        let errorMessage = error.message || "An error occurred while generating the response";
        
        if (error.response?.data?.error?.message) {
            errorMessage = error.response.data.error.message;
        } else if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
        } else if (error.status) {
            errorMessage = `API error (${error.status}): ${errorMessage}`;
        }
        
        res.status(error.status || 500).json({
            success: false, 
            message: errorMessage
        });
    }
}

// Image Generation Message Controller
export const imageMessageController = async (req, res) => {
    try{
        const userId = req.user._id;
        // Check credits
        if(req.user.credits < 2){
            return res.json({success: false, message: "You don't have enough credits to use this feature"})
        }
        const {prompt, chatId, isPublished} = req.body
        // Find chat
        const chat = await Chat.findOne({userId, _id: chatId})

        // Push user message
        chat.messages.push({
            role: "user",
            content: prompt,
            timestamp: Date.now(),
            isImage: false});

        // Encode the prompt
        const encodedPrompt = encodeURIComponent(prompt)

        // Construct ImageKit AI generation URL
        const generatedImageUrl = `${process.env.IMAGEKIT_URL_ENDPOINT}/ik-genimg-prompt-${encodedPrompt}/quickgpt/${Date.now()}.png?tr=w-800,h-800`;
        
        // Trigger generation by fetching from ImageKit
        const aiImageResponse = await axios.get(generatedImageUrl, {responseType:"arraybuffer"})

        // Convert to Base64
        const base64Image = `data:image/png;base64,${Buffer.from(aiImageResponse.data,"binary").toString('base64')}`;

        // Upload to ImageKit Media Library
        const uploadResponse = await imagekit.upload({
            file: base64Image,
            fileName: `${Date.now()}.png`,
            folder: "quickgpt"
        })

        const reply = {
            role: 'assistant',
            content: uploadResponse.url,
            timestamp: Date.now(),
            isImage: true,
            isPublished
        }

        res.json({success: true, reply})

        chat.messages.push(reply)
        await chat.save()

        await User.updateOne({_id: userId}, {$inc: {credits: -2}})
        
    } catch (error) {
        console.error('Error in imageMessageController:', error);
        
        // Handle rate limiting (429) errors
        if (error.status === 429 || error.response?.status === 429) {
            return res.status(429).json({
                success: false, 
                message: "Rate limit exceeded. Please wait a moment before trying again."
            });
        }
        
        // Handle API errors with better messages
        let errorMessage = error.message || "An error occurred while generating the image";
        
        if (error.response?.data?.error?.message) {
            errorMessage = error.response.data.error.message;
        } else if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
        } else if (error.status) {
            errorMessage = `API error (${error.status}): ${errorMessage}`;
        }
        
        res.status(error.status || 500).json({
            success: false, 
            message: errorMessage
        });
    }
}