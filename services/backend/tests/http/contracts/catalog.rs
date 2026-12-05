use crate::host::Site;

pub fn catalog(site: &Site) {
    assert_eq!(site.get("/api/health", &[]).status(), 200);
    let question = &site.settings.question;
    let detail = site.get(&format!("/api/questions/{question}"), &[]);

    assert_eq!(detail.status(), 200);
    let detail = crate::host::json_body(detail);
    let prompt = detail["statement"][0]["text"]
        .as_str()
        .expect("question text");

    assert_eq!(prompt, "Qual é a razão entre vinte e dez?");

    let mut page = site.get(&format!("/questoes/{question}"), &[]);

    assert_eq!(page.status(), 200);
    assert!(
        page.headers()["content-type"]
            .to_str()
            .unwrap()
            .contains("text/html")
    );
    let html = page.body_mut().read_to_string().unwrap();

    assert!(
        html.contains(&format!(">{prompt}<")),
        "missing visible question text"
    );

    let missing = site.get("/caminho-que-nao-existe", &[]);

    assert_eq!(missing.status(), 404);
    course_image(site);
}

fn course_image(site: &Site) {
    let mut media = site.get("/art/courses/matematica.webp", &[]);

    assert_eq!(media.status(), 200);
    let format = media.headers()["content-type"].to_str().unwrap();

    assert_eq!(format.split(';').next(), Some("image/webp"));
    let bytes = media.body_mut().read_to_vec().unwrap();

    assert_eq!(bytes.get(..4), Some(b"RIFF".as_slice()));
    assert_eq!(bytes.get(8..12), Some(b"WEBP".as_slice()));
}
