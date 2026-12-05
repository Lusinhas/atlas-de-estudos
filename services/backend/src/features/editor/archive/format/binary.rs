use std::{
    collections::BTreeMap,
    io::{self, Read},
};

use flate2::{Compression, read::GzDecoder, write::GzEncoder};
use tar::{Archive, Builder, Header};

const LIMIT: u64 = 32 * 1024 * 1024;

pub type Entries = BTreeMap<String, Vec<u8>>;

pub fn decode(data: &[u8]) -> io::Result<Entries> {
    let mut raw = Vec::new();
    GzDecoder::new(data).take(LIMIT + 1).read_to_end(&mut raw)?;
    if raw.len() as u64 > LIMIT {
        return Err(io::Error::new(io::ErrorKind::FileTooLarge, "archive size"));
    }

    let mut archive = Archive::new(raw.as_slice());
    let mut result = BTreeMap::new();

    for entry in archive.entries()? {
        let mut entry = entry?;
        let path = entry.path()?.into_owned();
        let Some(name) = path.to_str() else {
            return Err(invalid());
        };
        if !entry.header().entry_type().is_file()
            || !safe(name)
            || result.contains_key(name)
        {
            return Err(invalid());
        }

        let mut body = Vec::new();
        entry.read_to_end(&mut body)?;
        result.insert(name.to_owned(), body);
        if result.len() > 2048 {
            return Err(invalid());
        }
    }
    Ok(result)
}

pub fn encode(
    manifest: &[u8],
    path: &str,
    data: &[u8],
    media: &Entries,
) -> io::Result<Vec<u8>> {
    let total = volume_size(manifest.len(), data.len())
        + media
            .values()
            .map(|bytes| entry_size(bytes.len()))
            .sum::<usize>();
    if total as u64 > LIMIT {
        return Err(io::Error::new(io::ErrorKind::FileTooLarge, "archive size"));
    }

    let mut writer = Builder::new(GzEncoder::new(Vec::new(), Compression::fast()));
    append(&mut writer, "manifest.json", manifest)?;
    append(&mut writer, path, data)?;
    for (name, body) in media {
        append(&mut writer, name, body)?;
    }
    writer.into_inner()?.finish()
}

pub fn volume_size(manifest: usize, records: usize) -> usize {
    1024 + entry_size(manifest) + entry_size(records)
}

fn entry_size(bytes: usize) -> usize {
    512 * (1 + bytes.div_ceil(512))
}

fn append(
    writer: &mut Builder<GzEncoder<Vec<u8>>>,
    name: &str,
    bytes: &[u8],
) -> io::Result<()> {
    let mut header = Header::new_ustar();
    header.set_size(bytes.len() as u64);
    header.set_mode(0o600);
    header.set_path(name)?;
    header.set_cksum();
    writer.append(&header, bytes)
}

fn safe(path: &str) -> bool {
    !path.is_empty()
        && path.len() <= 512
        && !path.contains('\\')
        && path.split('/').all(|part| !matches!(part, "" | "." | ".."))
        && !path.chars().any(char::is_control)
}

fn invalid() -> io::Error {
    io::Error::new(io::ErrorKind::InvalidData, "invalid archive path")
}
