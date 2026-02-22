const { Bug, Project, User, Sprint } = require('./models');

async function test() {
    try {
        const bug = await Bug.findOne();
        if (!bug) {
            console.log('No bugs found in DB');
            return;
        }
        console.log('Testing Bug ID:', bug.id);
        const result = await Bug.findByPk(bug.id, {
            include: [
                { model: User, as: 'reporter', attributes: ['username'] },
                { model: User, as: 'assignee', attributes: ['username'] },
                { model: User, as: 'tester', attributes: ['username'] },
                { model: Project, attributes: ['name', 'description', 'file_url', 'start_date', 'end_date'] },
                { model: Sprint, attributes: ['name'] }
            ]
        });
        console.log('Result:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('ERROR:', error);
    } finally {
        process.exit();
    }
}

test();
