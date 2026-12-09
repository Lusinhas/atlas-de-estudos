use serde_json::Value;

pub(super) fn operations(spec: &Value) {
    let paths = spec["paths"].as_object().expect("path map");
    for (path, item) in paths {
        let domain = path
            .strip_prefix("/api/")
            .and_then(|part| part.split('/').next());
        assert!(
            matches!(
                domain,
                Some(
                    "assessments"
                        | "assets"
                        | "catalog"
                        | "courses"
                        | "dashboard"
                        | "essay-library"
                        | "essays"
                        | "exams"
                        | "health"
                        | "institutions"
                        | "lessons"
                        | "models"
                        | "offline"
                        | "openapi.json"
                        | "questions"
                        | "repertoires"
                        | "reviews"
                        | "search"
                        | "sections"
                        | "simulations"
                        | "site"
                        | "strategies"
                        | "surprise-training"
                        | "training"
                )
            ),
            "path outside the public catalog: {path}"
        );

        for method in item.as_object().expect("path item").keys() {
            let allowed = match method.as_str() {
                "get" => true,
                "head" => path == "/api/assets/{key}",
                "post" => matches!(
                    path.as_str(),
                    "/api/assessments/{id}" | "/api/simulations"
                ),
                _ => false,
            };
            assert!(
                allowed,
                "operation outside the public catalog: {method} {path}"
            );
        }
    }
}
