use log::{debug, error, info};
use reqwest::multipart;
use serde::{Deserialize, Serialize};

/// OpenAI-compatible ASR API client.
///
/// Sends audio (WAV/MP3/FLAC/PCM) to the `/audio/transcriptions` endpoint
/// following the OpenAI Whisper API format.
///
/// # Example
/// ```ignore
/// let result = transcribe_audio(
///     "https://api.groq.com/openai/v1",
///     "gsk_xxx",
///     "whisper-large-v3-turbo",
///     &wav_bytes,
///     Some("zh"),
/// ).await?;
/// ```

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AsrProviderConfig {
    pub base_url: String,
    pub api_key: String,
    pub model: String,
}

#[derive(Debug, Deserialize)]
struct TranscriptionResponse {
    text: String,
}

/// Transcribe audio bytes using an OpenAI-compatible ASR API.
///
/// # Arguments
/// * `config` - Provider config (base URL, API key, model name)
/// * `audio_data` - Raw audio bytes (WAV format recommended)
/// * `language` - Optional language code (e.g. "zh", "en", "auto")
///
/// # Returns
/// The transcribed text on success, or an error message.
pub async fn transcribe_audio(
    config: &AsrProviderConfig,
    audio_data: &[u8],
    language: Option<&str>,
) -> Result<String, String> {
    let url = format!(
        "{}/audio/transcriptions",
        config.base_url.trim_end_matches('/')
    );

    debug!(
        "OpenAI ASR: sending {} bytes to {} (model: {})",
        audio_data.len(),
        url,
        config.model
    );

    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(120))
        .build()
        .map_err(|e| format!("Failed to build HTTP client: {}", e))?;

    // Build multipart form: file + model + optional language
    let file_part = multipart::Part::bytes(audio_data.to_vec())
        .file_name("audio.wav")
        .mime_str("audio/wav")
        .map_err(|e| format!("Failed to create MIME part: {}", e))?;

    let mut form = multipart::Form::new()
        .text("model", config.model.clone())
        .part("file", file_part);

    if let Some(lang) = language {
        if !lang.is_empty() && lang != "auto" {
            form = form.text("language", lang.to_string());
        }
    }

    let response = client
        .post(&url)
        .header("Authorization", format!("Bearer {}", config.api_key))
        .multipart(form)
        .send()
        .await
        .map_err(|e| format!("ASR API request failed: {}", e))?;

    let status = response.status();
    if !status.is_success() {
        let error_text = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".to_string());
        error!("ASR API error ({}): {}", status, error_text);
        return Err(format!("ASR API returned {}: {}", status, error_text));
    }

    let transcription: TranscriptionResponse = response
        .json()
        .await
        .map_err(|e| format!("Failed to parse ASR response: {}", e))?;

    info!(
        "OpenAI ASR transcription succeeded: {} chars",
        transcription.text.len()
    );

    Ok(transcription.text)
}
