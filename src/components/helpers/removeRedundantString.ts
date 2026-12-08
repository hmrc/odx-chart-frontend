// This method will remove redundant string separated by seperator
const removeRedundantString = (
  redundantString: string,
  separator: string = ".",
) => {
  const list = redundantString.split(separator);
  const newList = [];
  let uniqueString = "";

  const emailPattern = new RegExp(/\S+@\S+\.\S+/);
  const checkEmail = emailPattern.test(redundantString);
  if (list.length > 0) {
    list.forEach((item) => {
      if (!newList.includes(item.trim())) {
        newList.push(item);
      }
    });
    if (newList.length > 0) {
      newList.forEach((element) => {
        let separatorToAdd = "";
        if (uniqueString.length > 0) {
          if (checkEmail) {
            separatorToAdd = ".";
          } else {
            separatorToAdd = ". ";
          }
        }
        uniqueString = uniqueString + separatorToAdd + element.trim();
      });
    }
  }
  return uniqueString;
};
export default removeRedundantString;
