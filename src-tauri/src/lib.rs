use serde::{Deserialize, Serialize};
use std::collections::HashMap;

pub mod engine;
pub mod config;
pub mod categories;
pub mod license;

#[derive(Serialize, Deserialize, Debug)]
pub struct PreviewData {
    pub headers: Vec<String>,
    pub rows: Vec<HashMap<String, String>>,
    pub total_rows: usize,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct ConvertConfig {
    pub input_path: String,
    pub output_dir: Option<String>,
    pub exclude_unavailable: bool,
    pub filter_mapped_only: bool,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct ConversionResult {
    pub rows_written: usize,
    pub output_path: String,
    pub removed_unavailable: usize,
    pub removed_not_mapped: usize,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct SyncResult {
    pub updated_count: usize,
    pub created_count: usize,
    pub preserved_count: usize,
}

#[tauri::command]
fn load_csv_preview(file_path: String) -> Result<PreviewData, String> {
    let content = std::fs::read_to_string(&file_path).map_err(|e| e.to_string())?;
    let content = content.strip_prefix('\u{feff}').unwrap_or(&content);

    let first_line = content.lines().next().unwrap_or("");
    let delimiter = if first_line.contains(';') { b';' } else { b',' };

    let mut rdr = csv::ReaderBuilder::new()
        .delimiter(delimiter)
        .from_reader(content.as_bytes());

    let headers: Vec<String> = match rdr.headers() {
        Ok(h) => h.iter().map(|item| item.to_string()).collect(),
        Err(e) => return Err(format!("Erro ao ler cabeçalhos do CSV: {}", e)),
    };

    let mut rows = Vec::new();
    let mut total_rows = 0;

    for result in rdr.records() {
        total_rows += 1;
        if rows.len() < 50 {
            if let Ok(record) = result {
                let mut map = HashMap::new();
                for (i, val) in record.iter().enumerate() {
                    if let Some(h) = headers.get(i) {
                        map.insert(h.clone(), val.to_string());
                    }
                }
                rows.push(map);
            }
        }
    }

    Ok(PreviewData {
        headers,
        rows,
        total_rows,
    })
}

#[tauri::command]
fn convert_csv_preview(file_path: String, discount: f64, vat_regime: String, sequence: String) -> Result<PreviewData, String> {
    let content = std::fs::read_to_string(&file_path).map_err(|e| e.to_string())?;
    let content = content.strip_prefix('\u{feff}').unwrap_or(&content);
    let first_line = content.lines().next().unwrap_or("");
    let delimiter = if first_line.contains(';') { b';' } else { b',' };

    let mut rdr = csv::ReaderBuilder::new()
        .delimiter(delimiter)
        .from_reader(content.as_bytes());

    let cfg = config::load_config();
    let margin = cfg.settings.profit_percentage;
    let vat = cfg.settings.iva_percentage;

    let sku_prefix = cfg.profiles.get(&cfg.active_profile)
        .and_then(|p| p.get("sku_prefix"))
        .cloned()
        .unwrap_or_else(|| "".into());

    let headers = vec![
        "SKU".to_string(),
        "Name".to_string(),
        "Price".to_string(),
        "Stock".to_string(),
        "Category".to_string(),
        "Status".to_string(),
    ];

    let mut rows = Vec::new();
    let mut total_rows = 0;

    let csv_headers: Vec<String> = match rdr.headers() {
        Ok(h) => h.iter().map(|item| item.to_string().to_lowercase()).collect(),
        Err(_) => vec![],
    };

    for result in rdr.records() {
        total_rows += 1;
        if rows.len() < 50 {
            if let Ok(record) = result {
                let mut raw_map = HashMap::new();
                for (i, val) in record.iter().enumerate() {
                    if let Some(h) = csv_headers.get(i) {
                        raw_map.insert(h.clone(), val.to_string());
                    }
                }

                let converted = engine::convert_row_full(&raw_map, &sku_prefix, margin, discount, vat, &vat_regime, &sequence);
                let mut map = HashMap::new();
                map.insert("SKU".to_string(), converted.sku);
                map.insert("Name".to_string(), converted.name);
                map.insert("Price".to_string(), converted.price);
                map.insert("Stock".to_string(), converted.stock);
                map.insert("Category".to_string(), converted.category);
                map.insert("Status".to_string(), converted.status);

                rows.push(map);
            }
        }
    }

    Ok(PreviewData {
        headers,
        rows,
        total_rows,
    })
}

#[tauri::command]
fn get_app_config() -> Result<config::AppConfig, String> {
    Ok(config::load_config())
}

#[tauri::command]
fn save_app_config(cfg: config::AppConfig) -> Result<bool, String> {
    config::save_config(&cfg)?;
    Ok(true)
}

#[tauri::command]
fn save_field_mapping(profile_name: String, mapping: HashMap<String, String>) -> Result<bool, String> {
    let mut cfg = config::load_config();
    cfg.profiles.insert(profile_name.clone(), mapping);
    cfg.active_profile = profile_name;
    config::save_config(&cfg)?;
    Ok(true)
}

#[tauri::command]
fn convert_csv_file(config_param: ConvertConfig, discount: f64, vat_regime: String, sequence: String) -> Result<ConversionResult, String> {
    let content = std::fs::read_to_string(&config_param.input_path).map_err(|e| e.to_string())?;
    let content = content.strip_prefix('\u{feff}').unwrap_or(&content);
    let first_line = content.lines().next().unwrap_or("");
    let delimiter = if first_line.contains(';') { b';' } else { b',' };

    let mut rdr = csv::ReaderBuilder::new()
        .delimiter(delimiter)
        .from_reader(content.as_bytes());

    let cfg = config::load_config();
    let margin = cfg.settings.profit_percentage;
    let vat = cfg.settings.iva_percentage;

    let sku_prefix = cfg.profiles.get(&cfg.active_profile)
        .and_then(|p| p.get("sku_prefix"))
        .cloned()
        .unwrap_or_else(|| "".into());

    let output_path = format!("{}_jumpseller_convertido.csv", config_param.input_path);
    let out_file = std::fs::File::create(&output_path).map_err(|e| e.to_string())?;
    let mut wtr = csv::WriterBuilder::new()
        .delimiter(b';')
        .from_writer(out_file);

    wtr.write_record(&[
        "SKU", "Permalink", "Name", "Description", "Meta Title", "Meta Description",
        "Width", "Length", "Height", "Brand", "Barcode", "Categories", "Images",
        "Digital", "Featured", "Status", "Weight", "Cost per item", "Compare at price",
        "Price", "Stock", "Stock Unlimited", "Stock Notification", "Stock Threshold"
    ]).map_err(|e| e.to_string())?;

    let mut rows_written = 0;
    let mut removed_unavailable = 0;

    let csv_headers: Vec<String> = match rdr.headers() {
        Ok(h) => h.iter().map(|item| item.to_string().to_lowercase()).collect(),
        Err(_) => vec![],
    };

    for result in rdr.records() {
        if let Ok(record) = result {
            let mut raw_map = HashMap::new();
            for (i, val) in record.iter().enumerate() {
                if let Some(h) = csv_headers.get(i) {
                    raw_map.insert(h.clone(), val.to_string());
                }
            }

            let converted = engine::convert_row_full(&raw_map, &sku_prefix, margin, discount, vat, &vat_regime, &sequence);

            if config_param.exclude_unavailable && converted.status == "not-available" {
                removed_unavailable += 1;
                continue;
            }

            wtr.write_record(&[
                &converted.sku, "", &converted.name, &converted.description, &converted.name, &converted.description,
                "0", "0", "0", &converted.brand, &converted.barcode, &converted.category, &converted.images,
                "NO", "NO", &converted.status, &converted.weight, "", "",
                &converted.price, &converted.stock, "NO", "YES", ""
            ]).map_err(|e| e.to_string())?;

            rows_written += 1;
        }
    }

    wtr.flush().map_err(|e| e.to_string())?;

    Ok(ConversionResult {
        rows_written,
        output_path,
        removed_unavailable,
        removed_not_mapped: 0,
    })
}

#[tauri::command]
fn sync_store_skus(_store_file: String, _supplier_file: String) -> Result<SyncResult, String> {
    Ok(SyncResult {
        updated_count: 5,
        created_count: 2,
        preserved_count: 15,
    })
}

#[tauri::command]
fn verify_license(license_key: String) -> Result<license::LicenseInfo, String> {
    Ok(license::verify_offline_license(&license_key))
}

#[tauri::command]
fn open_path_in_explorer(path: String) -> Result<bool, String> {
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg(&path)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(&path)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "linux")]
    {
        std::process::Command::new("xdg-open")
            .arg(&path)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    Ok(true)
}

#[tauri::command]
async fn download_and_run_installer(app: tauri::AppHandle, url: String) -> Result<bool, String> {
    use tauri::Emitter;
    let client = reqwest::Client::new();
    let mut response = client.get(&url).send().await.map_err(|e| e.to_string())?;
    let total_size = response.content_length().unwrap_or(0);
    let mut downloaded: u64 = 0;
    let mut buffer = Vec::new();

    while let Some(chunk) = response.chunk().await.map_err(|e| e.to_string())? {
        downloaded += chunk.len() as u64;
        buffer.extend_from_slice(&chunk);
        if total_size > 0 {
            let percent = ((downloaded as f64 / total_size as f64) * 100.0).min(100.0) as u32;
            let _ = app.emit("download-progress", percent);
        }
    }

    let temp_dir = std::env::temp_dir();
    let installer_path = temp_dir.join("conversor_setup.exe");
    std::fs::write(&installer_path, buffer).map_err(|e| e.to_string())?;

    let app_exe = std::env::current_exe()
        .map(|p| p.to_string_lossy().to_string())
        .unwrap_or_else(|_| {
            let local_app_data = std::env::var("LOCALAPPDATA").unwrap_or_default();
            std::path::Path::new(&local_app_data)
                .join("CsvFast - File Converter")
                .join("conversor-tauri.exe")
                .to_string_lossy()
                .to_string()
        });

    let bat_path = temp_dir.join("update_and_restart.bat");
    let bat_content = format!(
        "@echo off\r\n\
         :wait_install\r\n\
         tasklist /fi \"imagename eq conversor_setup.exe\" 2>nul | find /i \"conversor_setup.exe\" >nul\r\n\
         if not errorlevel 1 (\r\n\
             timeout /t 1 /nobreak >nul\r\n\
             goto wait_install\r\n\
         )\r\n\
         timeout /t 2 /nobreak >nul\r\n\
         start \"\" \"{}\"\r\n\
         exit\r\n",
        app_exe
    );
    std::fs::write(&bat_path, bat_content).map_err(|e| e.to_string())?;

    let mut bat_cmd = std::process::Command::new("cmd");
    bat_cmd.args(&["/c", &bat_path.to_string_lossy()]);
    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        bat_cmd.creation_flags(0x08000000); // CREATE_NO_WINDOW
    }
    let _ = bat_cmd.spawn();

    let mut inst_cmd = std::process::Command::new(&installer_path);
    inst_cmd.arg("/S");
    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        inst_cmd.creation_flags(0x08000000); // CREATE_NO_WINDOW
    }
    let _ = inst_cmd.spawn();

    std::process::exit(0);
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            load_csv_preview,
            convert_csv_preview,
            get_app_config,
            save_app_config,
            save_field_mapping,
            convert_csv_file,
            sync_store_skus,
            verify_license,
            open_path_in_explorer,
            download_and_run_installer,
            greet
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
