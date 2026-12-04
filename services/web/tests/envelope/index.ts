export async function zip(files: File[], descriptor = false) {
  const locals: BlobPart[] = [];
  const records: BlobPart[] = [];
  let offset = 0;
  let central = 0;

  for (const file of files) {
    const name = new TextEncoder().encode(file.name);
    const crc = Bun.hash.crc32(await file.arrayBuffer());
    const local = header(30 + name.length, 0x04034b50);
    const item = header(46 + name.length, 0x02014b50);
    local.setUint16(6, descriptor ? 8 : 0, true);
    item.setUint16(8, descriptor ? 8 : 0, true);
    local.setUint16(26, name.length, true);
    item.setUint16(28, name.length, true);
    item.setUint32(42, offset, true);
    new Uint8Array(local.buffer, 30).set(name);
    new Uint8Array(item.buffer, 46).set(name);

    for (const [i, value] of [crc, file.size, file.size].entries()) {
      item.setUint32(16 + i * 4, value, true);

      if (!descriptor) {
        local.setUint32(14 + i * 4, value, true);
      }
    }

    locals.push(local.buffer, file);

    if (descriptor) {
      const fields = header(16, 0x08074b50);
      fields.setUint32(4, crc, true);
      fields.setUint32(8, file.size, true);
      fields.setUint32(12, file.size, true);
      locals.push(fields.buffer);
    }

    records.push(item.buffer);
    offset += local.byteLength + file.size + (descriptor ? 16 : 0);
    central += item.byteLength;
  }

  const end = header(22, 0x06054b50);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, central, true);
  end.setUint32(16, offset, true);

  return new File([...locals, ...records, end.buffer], "acervo.zip");
}

function header(size: number, signature: number) {
  const view = new DataView(new ArrayBuffer(size));
  view.setUint32(0, signature, true);

  return view;
}
