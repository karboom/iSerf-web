
export const read_file = (file) => {
    return new Promise(function(resolve, reject) {
        var reader = new FileReader();
        reader.onload = function() {

            console.log(123)
            resolve(reader.result);
        };

        reader.onerror = function() {
            console.log(123)
            reject(reader.error);
        };

        reader.readAsText(file);
    });
}