mod content;
mod metadata;
mod sequence;

pub(crate) use content::{graded, read as detail, read_all as details};
pub(crate) use metadata::{apply_variant, exam};
pub(crate) use sequence::located;
